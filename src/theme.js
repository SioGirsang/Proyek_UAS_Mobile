export const colors = {
  bg: '#e6e9ef',
  panel: '#eef1f6',
  inset: '#e2e6ee',
  shadowDark: '#c5cad3',
  shadowLight: '#ffffff',
  ink: '#2a3142',
  muted: '#7a8294',
  border: '#dfe5ed',
  teal: '#2dd4bf',
  tealDeep: '#0d9488',
  tealSoft: '#d4f1eb',
  amber: '#f59e0b',
  amberSoft: '#fef0d4',
  violet: '#7c3aed',
  violetSoft: '#ede9fe',
  white: '#ffffff',
  danger: '#b91c1c',
  dangerSoft: '#fde8e8',
  dangerBorder: '#f5c2c2',
  featureFrom: '#1a2238',
  featureTo: '#3a3458',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 28,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 18,
  xl: 22,
  sheet: 28,
  pill: 999,
};

export const fontSize = {
  xs: 10,
  sm: 11,
  md: 13,
  lg: 14,
  xl: 19,
  xxl: 24,
  display: 32,
  hero: 48,
};

export const shadows = {
  raised: {
    shadowColor: '#b4bcc9',
    shadowOffset: { width: 6, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 14,
    elevation: 7,
  },
  soft: {
    shadowColor: '#b4bcc9',
    shadowOffset: { width: 4, height: 5 },
    shadowOpacity: 0.45,
    shadowRadius: 9,
    elevation: 4,
  },
  teal: {
    shadowColor: colors.tealDeep,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
};

export const raisedCard = {
  backgroundColor: colors.panel,
  borderRadius: radius.xl,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.7)',
  ...shadows.raised,
};

export const insetSurface = {
  backgroundColor: colors.inset,
  borderWidth: 1,
  borderColor: '#d2d8e2',
};
