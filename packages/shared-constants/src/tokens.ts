export const colors = {
  primary: '#2f2be0',
  primaryFixed: '#e1e0ff',
  primaryContainer: '#4b4cf8',
  secondary: '#3f47db',
  secondaryContainer: '#5a63f5',
  tertiary: '#3b4a8e',
  background: '#fcf9f8',
  backgroundSecondary: '#F5F6FF',
  surface: '#fcf9f8',
  cardSurface: '#F3F4FF',
  surfaceContainer: '#f0edec',
  surfaceContainerHighest: '#e5e2e1',
  textPrimary: '#1c1b1b',
  textSecondary: '#707070',
  textMuted: '#9C9C9C',
  divider: '#ECECF5',
  outline: '#767588',
  outlineVariant: '#c6c4d9',
  success: '#33C95D',
  warning: '#FFA72B',
  danger: '#E14B4B',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  white: '#ffffff',
};

export const typography = {
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    displayMd: 32,
    displayLg: 38,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
};

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  card: 24,
  full: 9999,
};

export const tokens = {
  colors,
  typography,
  spacing,
  radii,
};

export default tokens;
