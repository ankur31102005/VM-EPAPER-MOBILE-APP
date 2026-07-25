import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

export interface QuickAction {
  key: string;
  label: string;
  icon: string;
  onPress: () => void;
}

/** Row of quick-access shortcuts (Search, Downloads, Bookmarks, Notifications). */
export const QuickAccess: React.FC<{ actions: QuickAction[] }> = ({ actions }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.row}>
      {actions.map(a => (
        <Pressable
          key={a.key}
          onPress={a.onPress}
          android_ripple={{ color: theme.colors.surfaceVariant, borderless: false }}
          style={styles.item}>
          <View style={[styles.iconWrap, { backgroundColor: theme.colors.primaryContainer }]}>
            <Icon name={a.icon} size={22} color={theme.colors.primary} />
          </View>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            {a.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { alignItems: 'center', gap: 6, flex: 1 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, fontWeight: '500' },
});
