import { StyleSheet } from 'react-native';
import type { AppTheme } from '@theme/index';

export const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.colors.background,
    },
    list: {
      padding: t.spacing.lg,
      paddingTop: t.spacing.xs,
      gap: t.spacing.md,
      flexGrow: 1,
    },
    column: {
      gap: t.spacing.md,
      marginBottom: t.spacing.md,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: t.spacing.md,
      padding: t.spacing.lg,
    },
  });
