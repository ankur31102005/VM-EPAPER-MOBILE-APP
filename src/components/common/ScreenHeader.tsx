import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

interface Action {
  icon: string;
  onPress: () => void;
  accessibilityLabel: string;
}

interface Props {
  title: string;
  onBack?: () => void;
  onMenu?: () => void;
  actions?: Action[];
}

/** Titled top bar for inner screens: leading back/menu + title + trailing actions. */
export const ScreenHeader: React.FC<Props> = ({ title, onBack, onMenu, actions = [] }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          paddingTop: insets.top + 8,
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <View style={styles.left}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={10} style={styles.iconBtn} accessibilityLabel="Go back">
            <Icon name="arrow-left" size={26} color={theme.colors.onSurface} />
          </Pressable>
        )}
        {onMenu && !onBack && (
          <Pressable onPress={onMenu} hitSlop={10} style={styles.iconBtn} accessibilityLabel="Open menu">
            <Icon name="menu" size={26} color={theme.colors.onSurface} />
          </Pressable>
        )}
        <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.right}>
        {actions.map(a => (
          <Pressable key={a.icon} onPress={a.onPress} hitSlop={10} style={styles.iconBtn} accessibilityLabel={a.accessibilityLabel}>
            <Icon name={a.icon} size={24} color={theme.colors.onSurface} />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  right: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 6 },
  title: { fontSize: 20, fontWeight: '700', flexShrink: 1 },
});
