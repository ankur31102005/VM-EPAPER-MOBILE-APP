/**
 * Vidyarthi Mitra brand palette — derived from the official logo.
 * Logo tones: deep navy + silver/steel blue.
 * Material Design 3 aligned tokens, with light + dark variants.
 */

export const brand = {
  navy: '#1E2D50',
  navyDark: '#14213D',
  navyLight: '#3A4F7A',
  silver: '#8C96AA',
  silverLight: '#C8CDD8',
} as const;

export const lightColors = {
  // Core brand
  primary: brand.navy,
  primaryDark: brand.navyDark,
  onPrimary: '#FFFFFF',
  primaryContainer: '#DCE4F2',
  onPrimaryContainer: '#0E1A33',

  accent: '#3A5F95',
  onAccent: '#FFFFFF',
  accentContainer: '#D9E6F7',
  onAccentContainer: '#162A4A',

  // Surfaces
  background: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceVariant: '#EEF1F5',
  onSurface: '#1A1D21',
  onSurfaceVariant: '#5B6470',

  // Text
  textPrimary: '#1A1D21',
  textSecondary: '#5B6470',
  textTertiary: '#8A929E',
  textInverse: '#FFFFFF',

  // Utility
  border: '#E4E7EC',
  divider: '#EDEFF3',
  overlay: 'rgba(20, 33, 61, 0.55)',
  skeleton: '#E9ECF1',

  // Status
  success: '#2E9E5B',
  warning: '#E6A100',
  error: '#D64545',
  info: brand.navyLight,
};

export const darkColors: AppColors = {
  primary: '#A9BBDD',
  primaryDark: brand.navyDark,
  onPrimary: '#0E1A33',
  primaryContainer: '#344A73',
  onPrimaryContainer: '#DCE4F2',

  accent: '#8FAED6',
  onAccent: '#0E1A33',
  accentContainer: '#24385A',
  onAccentContainer: '#D9E6F7',

  background: '#0E141B',
  surface: '#161D26',
  surfaceVariant: '#1F2833',
  onSurface: '#E6E9EE',
  onSurfaceVariant: '#AEB6C2',

  textPrimary: '#E6E9EE',
  textSecondary: '#AEB6C2',
  textTertiary: '#7C8492',
  textInverse: '#0E141B',

  border: '#2A333F',
  divider: '#222A34',
  overlay: 'rgba(0, 0, 0, 0.65)',
  skeleton: '#222A34',

  success: '#4FBF7C',
  warning: '#F2B833',
  error: '#F06A6A',
  info: '#A9BBDD',
};

export type AppColors = { [K in keyof typeof lightColors]: string };
