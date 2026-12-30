import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

interface Props {
  title: string;
  /** Optional leading icon shown in a small tinted badge. */
  icon?: string;
  /** Icon/badge accent color (defaults to the theme primary). */
  color?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const SectionHeader: React.FC<Props> = ({ title, icon, color, actionLabel, onAction }) => {
  const { theme } = useTheme();
  const accent = color ?? theme.colors.primary;
  return (
    <View style={styles.row}>
      <View style={styles.titleWrap}>
        {icon ? (
          <View style={[styles.badge, { backgroundColor: `${accent}1A` }]}>
            <Icon name={icon} size={17} color={accent} />
          </View>
        ) : (
          <View style={[styles.accentBar, { backgroundColor: accent }]} />
        )}
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      </View>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} style={styles.action} hitSlop={8}>
          <Text style={[styles.actionText, { color: theme.colors.accent }]}>{actionLabel}</Text>
          <Icon name="chevron-right" size={18} color={theme.colors.accent} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  accentBar: { width: 4, height: 18, borderRadius: 2 },
  badge: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '800', letterSpacing: 0.2 },
  action: { flexDirection: 'row', alignItems: 'center' },
  actionText: { fontSize: 14, fontWeight: '600' },
});
