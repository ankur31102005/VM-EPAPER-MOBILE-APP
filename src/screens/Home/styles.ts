import { StyleSheet } from 'react-native';
import type { AppTheme } from '@theme/index';

export const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.colors.background,
    },
    content: {
      paddingHorizontal: t.spacing.lg,
      paddingTop: t.spacing.sm,
      paddingBottom: t.spacing.huge,
      gap: t.spacing.xxl,
    },
    section: {
      gap: t.spacing.md,
    },
    heroSkeleton: {
      gap: t.spacing.sm,
    },
    rail: {
      gap: t.spacing.md,
      paddingVertical: t.spacing.xs,
    },
  });
