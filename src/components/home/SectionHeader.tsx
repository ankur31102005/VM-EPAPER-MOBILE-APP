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
    <View style={styles.row}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} style={styles.action} hitSlop={8}>
          <Text style={[styles.actionText, { color: theme.colors.accent }]}>
            {actionLabel}
          </Text>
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
  title: { fontSize: 18, fontWeight: '700' },
  action: { flexDirection: 'row', alignItems: 'center' },
  actionText: { fontSize: 14, fontWeight: '600' },
});
