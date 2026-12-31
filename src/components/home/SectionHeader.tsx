import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

interface Props {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const SectionHeader: React.FC<Props> = ({ title, actionLabel, onAction }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.row, { borderBottomColor: theme.colors.divider }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          style={styles.action}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}>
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
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: 8,
  },
  title: { fontSize: 19, fontWeight: '700', letterSpacing: 0.1, flexShrink: 1 },
  action: { flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  actionText: { fontSize: 14, fontWeight: '600' },
});
