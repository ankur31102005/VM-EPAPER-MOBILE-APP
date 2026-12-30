import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { AnimatedPressable } from '@components/common/AnimatedPressable';

export interface QuickAction {
  key: string;
  label: string;
  icon: string;
  onPress: () => void;
  /** Accent color for the icon badge (defaults to the theme accent). */
  color?: string;
}

/** Row of quick-access shortcuts with colorful rounded icon badges. */
export const QuickAccess: React.FC<{ actions: QuickAction[] }> = ({ actions }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.row}>
      {actions.map(a => {
        const color = a.color ?? theme.colors.accent;
        return (
          <AnimatedPressable
            key={a.key}
            onPress={a.onPress}
            android_ripple={{ color: theme.colors.surfaceVariant, borderless: false }}
            style={styles.item}
            scaleTo={0.93}>
            <View style={[styles.iconWrap, { backgroundColor: `${color}1A` }]}>
              <Icon name={a.icon} size={23} color={color} />
            </View>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]} numberOfLines={1}>
              {a.label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { alignItems: 'center', gap: 6, flex: 1 },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, fontWeight: '600' },
});
