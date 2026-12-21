export const CAMPUS_CRUSH_THEME = {
  colors: {
    deepPlum: '#190819',
    darkPurple: '#260B2C',
    surfaceElevated: '#31103A',
    neonPink: '#FF2997',
    softPink: '#FF85BE',
    creamWhite: '#FFF1F5',
    creamMuted: '#E5C3D8',
    plumMuted: '#AB82A5',
    purpleAccent: '#9236BD',
    amber: '#FBBF24',
    mint: '#5EEAD4',
  },
  fonts: {
    display: "'Fraunces', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },
  radii: {
    sm: '10px',
    md: '16px',
    lg: '22px',
    pill: '9999px',
  },
  spacing: {
    headerHeight: '60px',
    pageMaxWidth: '960px',
    touchTargetMin: '44px',
  },
} as const;

export type CampusCrushTheme = typeof CAMPUS_CRUSH_THEME;
