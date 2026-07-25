import { StyleSheet } from 'react-native';
import type { AppTheme } from '@theme/index';

export const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.colors.background,
    },
    scroll: {
      paddingHorizontal: t.spacing.xl,
      paddingTop: t.spacing.xxl,
    },
    header: {
      alignItems: 'center',
      gap: t.spacing.sm,
      marginBottom: t.spacing.xxxl,
    },
    title: {
      marginTop: t.spacing.xl,
      fontSize: t.typography.headlineLarge.fontSize,
      fontWeight: t.fontWeight.bold,
      color: t.colors.textPrimary,
    },
    subtitle: {
      fontSize: t.typography.bodyMedium.fontSize,
      color: t.colors.textSecondary,
    },
    list: {
      gap: t.spacing.md,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.lg,
      padding: t.spacing.xl,
      borderRadius: t.radius.lg,
    },
    dot: {
      width: 14,
      height: 14,
      borderRadius: 7,
    },
    cardText: {
      flex: 1,
    },
    native: {
      fontSize: t.typography.titleLarge.fontSize,
      fontWeight: t.fontWeight.bold,
      color: t.colors.textPrimary,
    },
    english: {
      fontSize: t.typography.bodySmall.fontSize,
      color: t.colors.textSecondary,
      marginTop: 2,
    },
    footer: {
      paddingHorizontal: t.spacing.xl,
      paddingTop: t.spacing.md,
      gap: t.spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.colors.border,
    },
    hint: {
      textAlign: 'center',
      fontSize: t.typography.caption.fontSize,
      color: t.colors.textTertiary,
    },
  });
