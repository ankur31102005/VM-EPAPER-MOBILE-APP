import { StyleSheet } from 'react-native';
import type { AppTheme } from '@theme/index';

export const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    pager: {
      flex: 1,
    },
    pageContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.background,
      gap: t.spacing.md,
    },
    loadingText: {
      color: t.colors.textSecondary,
      fontSize: t.typography.bodyMedium.fontSize,
    },
    backLink: {
      marginTop: t.spacing.sm,
      padding: t.spacing.sm,
    },
    backLinkText: {
      color: t.colors.accent,
      fontSize: t.typography.bodyMedium.fontSize,
      fontWeight: t.fontWeight.semibold,
    },
    // Chrome
    topBar: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: t.spacing.md,
      paddingBottom: t.spacing.md,
      backgroundColor: 'rgba(0,0,0,0.55)',
      gap: t.spacing.sm,
    },
    iconBtn: {
      padding: t.spacing.xs,
      minWidth: 40,
      alignItems: 'center',
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    dlProgress: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 40,
    },
    dlText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontWeight: '700',
      marginTop: 1,
    },
    titleWrap: {
      flex: 1,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: t.spacing.sm,
    },
    title: {
      color: '#FFFFFF',
      fontSize: t.typography.titleMedium.fontSize,
      fontWeight: t.fontWeight.semibold,
      flexShrink: 1,
    },
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      alignItems: 'center',
      paddingTop: t.spacing.md,
      backgroundColor: 'rgba(0,0,0,0.55)',
    },
    bottomRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
    },
    // Side navigation arrows
    sideArrows: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    arrowBtn: {
      position: 'absolute',
      top: '50%',
      marginTop: -24,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(0,0,0,0.45)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    arrowLeft: { left: t.spacing.md },
    arrowRight: { right: t.spacing.md },
    articlesBtn: {
      elevation: 3,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
    },
    counter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      paddingHorizontal: t.spacing.lg,
      paddingVertical: t.spacing.sm,
      borderRadius: t.radius.pill,
      backgroundColor: 'rgba(255,255,255,0.18)',
    },
    counterText: {
      color: '#FFFFFF',
      fontSize: t.typography.label.fontSize,
      fontWeight: t.fontWeight.semibold,
      letterSpacing: 0.5,
    },
  });
