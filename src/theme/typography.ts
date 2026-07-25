/**
 * Typography ramp. Language-aware: Devanagari (Hindi/Marathi) needs slightly
 * larger line-heights than Latin for comfortable reading.
 */
import { Platform } from 'react-native';

const sans = Platform.select({ android: 'sans-serif', default: 'System' });
const sansMedium = Platform.select({
  android: 'sans-serif-medium',
  default: 'System',
});

export const fontFamily = {
  regular: sans,
  medium: sansMedium,
  bold: Platform.select({ android: 'sans-serif', default: 'System' }),
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

// Devanagari-aware line-height multiplier
export const lineHeightFor = (fontSize: number, isDevanagari = false) =>
  Math.round(fontSize * (isDevanagari ? 1.55 : 1.4));

export const typography = {
  displayLarge: { fontSize: 34, fontWeight: fontWeight.bold, lineHeight: 42 },
  displayMedium: { fontSize: 28, fontWeight: fontWeight.bold, lineHeight: 36 },
  headlineLarge: { fontSize: 24, fontWeight: fontWeight.bold, lineHeight: 32 },
  headlineMedium: { fontSize: 20, fontWeight: fontWeight.semibold, lineHeight: 28 },
  titleLarge: { fontSize: 18, fontWeight: fontWeight.semibold, lineHeight: 26 },
  titleMedium: { fontSize: 16, fontWeight: fontWeight.medium, lineHeight: 24 },
  bodyLarge: { fontSize: 16, fontWeight: fontWeight.regular, lineHeight: 24 },
  bodyMedium: { fontSize: 14, fontWeight: fontWeight.regular, lineHeight: 22 },
  bodySmall: { fontSize: 13, fontWeight: fontWeight.regular, lineHeight: 20 },
  label: { fontSize: 12, fontWeight: fontWeight.medium, lineHeight: 16 },
  caption: { fontSize: 11, fontWeight: fontWeight.regular, lineHeight: 15 },
} as const;

export type TypographyVariant = keyof typeof typography;
