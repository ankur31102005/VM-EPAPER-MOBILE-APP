import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

interface Props {
  icon?: string;
  title: string;
  message?: string;
}

export const EmptyState: React.FC<Props> = ({
  icon = 'newspaper-variant-outline',
  title,
  message,
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.c}>
      <Icon name={icon} size={44} color={theme.colors.textTertiary} />
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      {message && (
        <Text style={[styles.msg, { color: theme.colors.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  c: { alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32 },
  title: { fontSize: 16, fontWeight: '700', marginTop: 8 },
  msg: { fontSize: 14, textAlign: 'center' },
});
