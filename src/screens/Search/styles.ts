import { StyleSheet } from 'react-native';
import type { AppTheme } from '@theme/index';

export const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: t.colors.background },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      marginHorizontal: t.spacing.lg,
      marginTop: t.spacing.md,
      paddingHorizontal: t.spacing.md,
      height: 48,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    input: {
      flex: 1,
      fontSize: t.typography.bodyLarge.fontSize,
      color: t.colors.textPrimary,
      padding: 0,
    },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing.sm },
    loadingText: { color: t.colors.textSecondary, fontSize: t.typography.bodyMedium.fontSize },
    list: { padding: t.spacing.lg, gap: t.spacing.md },
    row: {
      backgroundColor: t.colors.surface,
      borderRadius: t.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      padding: t.spacing.lg,
      gap: t.spacing.xs,
    },
    rowHead: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: t.spacing.sm,
    },
    rowTitle: {
      flex: 1,
      fontSize: t.typography.titleMedium.fontSize,
      fontWeight: t.fontWeight.bold,
      color: t.colors.textPrimary,
      lineHeight: 22,
    },
    snippet: {
      fontSize: t.typography.bodySmall.fontSize,
      color: t.colors.textSecondary,
      lineHeight: 19,
    },
    meta: {
      fontSize: t.typography.caption.fontSize,
      color: t.colors.textTertiary,
      marginTop: t.spacing.xxs,
    },
  });
