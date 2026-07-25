/**
 * Vidyarthi Mitra brand palette — derived from the official logo.
 * Brand seeds: Navy #1F3A5C (structure) + Orange #F5821F (accent).
 * Material Design 3 aligned tokens, with light + dark variants.
 */

export const brand = {
  navy: '#1F3A5C',
  navyDark: '#152943',
  navyLight: '#2E5486',
  orange: '#F5821F',
  orangeDark: '#D96D0C',
  orangeLight: '#FF9E45',
} as const;

export const lightColors = {
  // Core brand
  primary: brand.navy,
  primaryDark: brand.navyDark,
  onPrimary: '#FFFFFF',
  primaryContainer: '#D7E3F5',
  onPrimaryContainer: '#0B1A2C',

  accent: brand.orange,
  onAccent: '#FFFFFF',
  accentContainer: '#FFE3C7',
  onAccentContainer: '#4A2500',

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
  overlay: 'rgba(21, 41, 67, 0.55)',
  skeleton: '#E9ECF1',

  // Status
  success: '#2E9E5B',
  warning: '#E6A100',
  error: '#D64545',
  info: brand.navyLight,
};

export const darkColors: AppColors = {
  primary: '#8FB4E6',
  primaryDark: brand.navyDark,
  onPrimary: '#0B1A2C',
  primaryContainer: '#2E5486',
  onPrimaryContainer: '#D7E3F5',

  accent: brand.orangeLight,
  onAccent: '#3A1D00',
  accentContainer: '#8A4A00',
  onAccentContainer: '#FFE3C7',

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
  info: '#8FB4E6',
};

export type AppColors = { [K in keyof typeof lightColors]: string };
