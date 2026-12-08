import { lazy, Suspense, useDeferredValue, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ForecastPanel } from '@/components/ForecastPanel';
import { RouteList } from '@/components/RouteList';
import { TripForm } from '@/components/TripForm';
import { useHeatmap } from '@/hooks/useHeatmap';
import { useTripPlan } from '@/hooks/useTripPlan';
import type { TripPlanRequestDTO } from '@/types/dto/trips';

// The map library is large; load it after the form.
const RouteMap = lazy(async () => {
    const module = await import('@/components/RouteMap');
    return { default: module.RouteMap };
});

export function App() {
    const {
        plan,
        destinationName,
        error,
        isLoading,
        planRoutes,
        selectedIndex,
        selectRoute,
    } = useTripPlan();
    const forecast = useHeatmap();
    const [hour, setHour] = useState(0);
    const [previewIndex, setPreviewIndex] = useState<number | null>(null);

    async function handleSubmit(trip: TripPlanRequestDTO, destination: string) {
        const newPlan = await planRoutes(trip, destination);
        if (newPlan) {
            setHour(0);
            forecast.loadHeatmap(newPlan, trip);
        }
    }
    const shownHour = useDeferredValue(hour);
    const shownPlan = isLoading ? null : plan;

    return (
        <Box sx={{ minHeight: '100vh' }}>
            <Box
                component="header"
                sx={{
                    px: { xs: 2, md: 3 },
                    py: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    bgcolor: 'background.paper',
                }}
            >
                <Box
                    component="svg"
                    viewBox="0 0 40 40"
                    aria-hidden="true"
                    sx={{
                        width: 40,
                        height: 40,
                        color: 'primary.main',
                        flexShrink: 0,
                    }}
                >
                    <path fill="currentColor" d="M4 4h32v32H4z" />
                    <path
                        fill="var(--rigcast-ink)"
                        d="M12 30 17 10h6l5 20h-5l-3-14-3 14z"
                    />
                    <path
                        stroke="var(--rigcast-ink)"
                        strokeWidth="2"
                        d="M20 24v6"
                    />
                </Box>
                <Box sx={{ flex: 1 }}>
                    <Typography
                        component="span"
                        sx={{
                            fontSize: '1.5rem',
                            fontWeight: 800,
                            letterSpacing: '-0.04em',
                        }}
                    >
                        RigCast
                    </Typography>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', letterSpacing: '0.12em' }}
                    >
                        WEATHER INTELLIGENCE FOR THE ROAD
                    </Typography>
                </Box>
                <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ display: { xs: 'none', sm: 'block' } }}
                >
                    Truck route planner
                </Typography>
            </Box>
            <Box
                component="main"
                sx={{
                    p: { xs: 2, md: 3 },
                    display: 'grid',
                    gap: 2.5,
                    gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        md: 'minmax(0, 1fr) 390px',
                    },
                    gridTemplateAreas: {
                        xs: '"planner" "map" "routes"',
                        md: '"map planner" "map routes"',
                    },
                    gridTemplateRows: { md: 'auto 1fr' },
                    alignItems: 'start',
                }}
            >
                <Box
                    component="section"
                    aria-labelledby="trip-heading"
                    sx={{
                        gridArea: 'planner',
                        minWidth: 0,
                        p: 2.5,
                        bgcolor: 'background.paper',
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                    }}
                >
                    <Typography variant="overline" color="primary">
                        02 / TRIP PARAMETERS
                    </Typography>
                    <Typography id="trip-heading" variant="h1" sx={{ mb: 1 }}>
                        Know what’s ahead.
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3 }}
                    >
                        Compare the weather along your truck routes before you
                        roll.
                    </Typography>
                    <TripForm
                        isLoading={isLoading}
                        error={error}
                        onSubmit={handleSubmit}
                    />
                </Box>
                <Box
                    component="section"
                    aria-labelledby="map-heading"
                    sx={{
                        gridArea: 'map',
                        minWidth: 0,
                        position: { md: 'sticky' },
                        top: 16,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                    }}
                >
                    <Box
                        sx={{
                            px: 2.5,
                            py: 1.5,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Box sx={{ flex: 1 }}>
                            <Typography
                                variant="overline"
                                color="text.secondary"
                            >
                                01 / ROUTE WORKSPACE
                            </Typography>
                            <Typography id="map-heading" variant="h2">
                                The road, in context.
                            </Typography>
                        </Box>
                        <Typography
                            variant="caption"
                            color="primary"
                            role="status"
                        >
                            {isLoading
                                ? 'Checking routes…'
                                : `${shownPlan?.routes.length ?? 0} routes planned`}
                        </Typography>
                    </Box>
                    <Box
                        sx={{
                            height: { xs: 420, md: 'min(62vh, 720px)' },
                            minHeight: 360,
                            position: 'relative',
                        }}
                    >
                        <Suspense fallback={<MapLoading />}>
                            <RouteMap
                                routes={shownPlan?.routes ?? []}
                                selectedIndex={selectedIndex}
                                previewIndex={previewIndex}
                                heatmap={shownPlan ? forecast.heatmap : null}
                                hour={shownHour}
                                onSelect={selectRoute}
                            />
                        </Suspense>
                    </Box>
                    {shownPlan ? (
                        <ForecastPanel
                            heatmap={forecast.heatmap}
                            isLoading={forecast.isLoading}
                            error={forecast.error}
                            hour={hour}
                            onHourChange={setHour}
                        />
                    ) : (
                        <Box
                            sx={{
                                p: 2.5,
                                borderTop: 1,
                                borderColor: 'divider',
                            }}
                        >
                            <Typography variant="overline" color="primary">
                                48-HOUR WEATHER WINDOW
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Plan a trip to inspect weather risk along the
                                corridor, hour by hour.
                            </Typography>
                        </Box>
                    )}
                </Box>
                <Box sx={{ gridArea: 'routes', minWidth: 0 }}>
                    {isLoading && <Planning />}
                    {shownPlan && (
                        <RouteList
                            routes={shownPlan.routes}
                            destinationName={destinationName}
                            selectedIndex={selectedIndex}
                            onSelect={selectRoute}
                            onPreview={setPreviewIndex}
                        />
                    )}
                    {!isLoading && !shownPlan && (
                        <Box
                            sx={{
                                p: 2.5,
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1,
                            }}
                        >
                            <Typography
                                variant="overline"
                                color="text.secondary"
                            >
                                03 / ROUTE COMPARISON
                            </Typography>
                            <Typography variant="h2" sx={{ mb: 1 }}>
                                Your next move starts here.
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Enter your trip above. Your route options, risk
                                breakdown and recommendation will appear here.
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

function Planning() {
    return (
        <Stack spacing={1.5} aria-busy="true">
            <Typography variant="body2" role="status">
                Finding truck routes and checking the weather at every
                checkpoint.
            </Typography>
            <Skeleton variant="rounded" height={150} />
            <Skeleton variant="rounded" height={150} />
            <Skeleton variant="rounded" height={150} />
        </Stack>
    );
}

function MapLoading() {
    return (
        <Box
            sx={{
                height: '100%',
                display: 'grid',
                placeItems: 'center',
            }}
        >
            <CircularProgress aria-label="Loading map" />
        </Box>
    );
}
