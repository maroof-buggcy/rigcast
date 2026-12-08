import overpassFont from '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2';
import { createTheme } from '@mui/material/styles';

export const colors = {
    primary: '#f3b84b',
    secondary: '#86cdd3',
    background: '#101418',
    surface: '#1a2027',
    selectedSurface: '#303a45',
    text: '#f4f3ee',
    muted: '#b2beca',
    border: '#697b8d',
    divider: '#38434f',
    white: '#ffffff',
    routeMuted: '#667789',
};

export const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: colors.primary, contrastText: colors.background },
        secondary: { main: colors.secondary, contrastText: colors.background },
        text: { primary: colors.text, secondary: colors.muted },
        background: { default: colors.background, paper: colors.surface },
        divider: colors.divider,
    },
    typography: {
        fontFamily: '"Overpass Variable", system-ui, sans-serif',
        button: { textTransform: 'none', fontWeight: 750 },
        h1: {
            fontSize: '1.65rem',
            fontWeight: 800,
            lineHeight: 1.2,
            letterSpacing: '-0.035em',
        },
        h2: { fontSize: '1.05rem', fontWeight: 750 },
        overline: {
            fontSize: '0.65rem',
            fontWeight: 700,
            letterSpacing: '0.12em',
            lineHeight: 2,
        },
    },
    shape: { borderRadius: 4 },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { minHeight: 44 } },
        },
        MuiTextField: { defaultProps: { size: 'small' } },
        MuiOutlinedInput: {
            styleOverrides: {
                notchedOutline: { borderColor: colors.border },
            },
        },
        MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiChip: {
            styleOverrides: { root: { borderRadius: 3, fontWeight: 700 } },
        },
        MuiCssBaseline: {
            styleOverrides: {
                '@font-face': {
                    fontFamily: 'Overpass Variable',
                    fontWeight: '100 900',
                    fontDisplay: 'swap',
                    src: `url(${overpassFont}) format('woff2')`,
                    ascentOverride: '98%',
                    descentOverride: '28%',
                    lineGapOverride: '0%',
                },
                ':root': {
                    '--rigcast-ink': colors.background,
                    colorScheme: 'dark',
                },
                body: { fontVariantNumeric: 'tabular-nums' },
                'button:focus-visible, a:focus-visible': {
                    outline: `3px solid ${colors.primary}`,
                    outlineOffset: 3,
                },
                '.maplibregl-map .maplibregl-popup-content': {
                    background: colors.surface,
                    color: colors.text,
                    border: `1px solid ${colors.border}`,
                    padding: 18,
                    borderRadius: 4,
                },
                '.maplibregl-map .maplibregl-popup-close-button': {
                    color: colors.text,
                    fontSize: '1.5rem',
                    padding: '0 6px',
                },
                '.maplibregl-map .maplibregl-popup-anchor-bottom .maplibregl-popup-tip':
                    {
                        borderTopColor: colors.surface,
                    },
                '.maplibregl-map .maplibregl-popup-anchor-top .maplibregl-popup-tip':
                    {
                        borderBottomColor: colors.surface,
                    },
                '.maplibregl-map .maplibregl-popup-anchor-left .maplibregl-popup-tip':
                    {
                        borderRightColor: colors.surface,
                    },
                '.maplibregl-map .maplibregl-popup-anchor-right .maplibregl-popup-tip':
                    {
                        borderLeftColor: colors.surface,
                    },
                '@media (prefers-reduced-motion: reduce)': {
                    '.MuiSkeleton-root, .MuiSkeleton-root::after, .MuiCircularProgress-root, .MuiCircularProgress-circle':
                        { animation: 'none' },
                },
            },
        },
    },
});
