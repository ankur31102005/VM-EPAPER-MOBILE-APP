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
}

/** Compact shortcut rail using the same restrained brand treatment throughout. */
export const QuickAccess: React.FC<{ actions: QuickAction[] }> = ({ actions }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.row,
        {
          borderTopColor: theme.colors.divider,
          borderBottomColor: theme.colors.divider,
        },
      ]}>
      {actions.map((action, index) => (
        <React.Fragment key={action.key}>
          <AnimatedPressable
            onPress={action.onPress}
            android_ripple={{ color: theme.colors.surfaceVariant, borderless: false }}
            style={styles.item}
            scaleTo={0.98}
            accessibilityRole="button"
            accessibilityLabel={action.label}>
            <Icon name={action.icon} size={20} color={theme.colors.primary} />
            <Text
              style={[styles.label, { color: theme.colors.textPrimary }]}
              numberOfLines={2}>
              {action.label}
            </Text>
          </AnimatedPressable>
          {index < actions.length - 1 && (
            <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    flex: 1,
    minHeight: 68,
    paddingHorizontal: 2,
  },
  divider: { width: StyleSheet.hairlineWidth, height: 34 },
  label: { fontSize: 11, fontWeight: '600' },
});
