import { lightColors, darkColors, brand, AppColors } from './colors';
import { typography, fontFamily, fontWeight, lineHeightFor } from './typography';
import { spacing, radius, elevation } from './spacing';

export interface AppTheme {
  dark: boolean;
  colors: AppColors;
  typography: typeof typography;
  fontFamily: typeof fontFamily;
  fontWeight: typeof fontWeight;
  spacing: typeof spacing;
  radius: typeof radius;
  elevation: typeof elevation;
}

export const lightTheme: AppTheme = {
  dark: false,
  colors: lightColors,
  typography,
  fontFamily,
  fontWeight,
  spacing,
  radius,
  elevation,
};

export const darkTheme: AppTheme = {
  ...lightTheme,
  dark: true,
  colors: darkColors,
};

export { brand, lineHeightFor };
export * from './colors';
export * from './typography';
export * from './spacing';
