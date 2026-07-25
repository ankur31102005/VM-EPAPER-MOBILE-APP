import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { BrandLogo } from '@components/common/BrandLogo';

interface Action {
  icon: string;
  onPress: () => void;
  accessibilityLabel: string;
}

interface Props {
  onMenu?: () => void;
  actions?: Action[];
  showLogo?: boolean;
}

/** Top app bar: hamburger + brand logo + right-side action icons. */
export const AppHeader: React.FC<Props> = ({ onMenu, actions = [], showLogo = true }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          paddingTop: insets.top + 6,
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <View style={styles.left}>
        {onMenu && (
          <Pressable onPress={onMenu} hitSlop={10} style={styles.iconBtn} accessibilityLabel="Open menu">
            <Icon name="menu" size={26} color={theme.colors.onSurface} />
          </Pressable>
        )}
        {showLogo && <BrandLogo width={132} />}
      </View>

      <View style={styles.right}>
        {actions.map(a => (
          <Pressable
            key={a.icon}
            onPress={a.onPress}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityLabel={a.accessibilityLabel}>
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
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: { padding: 6 },
});
