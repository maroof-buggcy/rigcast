import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { RiskBar } from '@/components/RiskBar';
import { formatDateTime, formatDuration, formatMiles } from '@/lib/format';
import { RISK_LABELS, riskRank, riskSummary } from '@/lib/risk';
import { colors } from '@/theme';
import type { TripPlanResponseRouteDTO } from '@/types/dto/trips';

type RouteCardProps = {
    route: TripPlanResponseRouteDTO;
    name: string;
    destinationName: string;
    isSelected: boolean;
    onSelect: () => void;
    onPreview: (isPreviewing: boolean) => void;
};

export function RouteCard({
    route,
    name,
    destinationName,
    isSelected,
    onSelect,
    onPreview,
}: RouteCardProps) {
    const textColor = colors.text;

    return (
        <ButtonBase
            onClick={onSelect}
            onMouseEnter={() => onPreview(true)}
            onMouseLeave={() => onPreview(false)}
            onFocus={() => onPreview(true)}
            onBlur={() => onPreview(false)}
            aria-pressed={isSelected}
            sx={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                p: 0,
                borderRadius: 1,
                color: textColor,
                bgcolor: isSelected ? colors.selectedSurface : colors.surface,
                border: 2,
                borderColor: isSelected ? colors.primary : 'divider',
                '&:hover': { borderColor: colors.primary },
                '&.Mui-focusVisible': {
                    outline: `3px solid ${colors.primary}`,
                },
            }}
        >
            <Box
                sx={{
                    p: 2,
                }}
            >
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center' }}
                >
                    <Typography
                        variant="body2"
                        sx={{ flex: 1, fontWeight: 700 }}
                    >
                        {name}
                    </Typography>
                    {route.recommended && (
                        <Chip
                            label="Recommended"
                            color="secondary"
                            size="small"
                        />
                    )}
                    {!route.travel_advised && (
                        <Chip label="Not advised" color="error" size="small" />
                    )}
                </Stack>

                <Stack
                    direction="row"
                    sx={{ alignItems: 'baseline', mt: 0.5, gap: 1 }}
                >
                    <Typography
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            overflowWrap: 'anywhere',
                            fontSize: '1.05rem',
                            fontWeight: 700,
                        }}
                    >
                        {destinationName}
                    </Typography>
                    <Typography sx={{ fontSize: '1.6rem', fontWeight: 800 }}>
                        {formatMiles(route.distance_miles)}
                    </Typography>
                </Stack>

                <Typography variant="body2" sx={{ opacity: 0.85 }}>
                    {formatDuration(route.duration_seconds)} driving, arrives{' '}
                    {formatDateTime(route.arrival)}
                </Typography>

                <Box sx={{ mt: 1.5, mb: 0.5 }}>
                    <RiskBar milesByLevel={route.miles_by_level} />
                </Box>
                <RiskSummary route={route} />
                <WorstSpot route={route} />
                {route.recommendation_reason && (
                    <Typography
                        variant="body2"
                        sx={{ mt: 0.5, fontWeight: 700 }}
                    >
                        Why: {route.recommendation_reason}
                    </Typography>
                )}
            </Box>
        </ButtonBase>
    );
}

function WorstSpot({ route }: { route: TripPlanResponseRouteDTO }) {
    let worst = route.checkpoints[0];
    for (const checkpoint of route.checkpoints) {
        if (riskRank(checkpoint.level) > riskRank(worst.level)) {
            worst = checkpoint;
        }
    }

    if (!worst || worst.level === 'low') {
        return (
            <Typography variant="body2">Clear weather the whole way</Typography>
        );
    }
    return (
        <Typography variant="body2">
            {`Worst: ${RISK_LABELS[worst.level]} at mile ${Math.round(worst.miles_from_start)}, ${formatDateTime(worst.arrival)}, ${worst.reasons.join(', ')}`}
        </Typography>
    );
}

function RiskSummary({ route }: { route: TripPlanResponseRouteDTO }) {
    return (
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
            {riskSummary(route)}
        </Typography>
    );
}
