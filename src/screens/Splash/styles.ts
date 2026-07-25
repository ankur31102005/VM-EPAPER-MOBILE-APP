import { StyleSheet } from 'react-native';
import type { AppTheme } from '@theme/index';

export const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoWrap: {
      alignItems: 'center',
    },
    appName: {
      marginTop: t.spacing.xl,
      color: t.colors.onPrimary,
      fontSize: t.typography.headlineMedium.fontSize,
      fontWeight: t.fontWeight.bold,
      letterSpacing: 0.3,
    },
    footer: {
      position: 'absolute',
      bottom: t.spacing.huge,
      alignItems: 'center',
      gap: t.spacing.md,
    },
    tagline: {
      color: t.colors.onPrimary,
      opacity: 0.85,
      fontSize: t.typography.bodySmall.fontSize,
    },
  });
