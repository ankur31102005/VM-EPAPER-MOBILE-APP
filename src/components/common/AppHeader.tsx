import React from 'react';
import { View, Pressable, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

// Fixed brand navy so the app bar looks the same in light & dark themes.
const NAVY = '#1E2D50';
const ON_NAVY = '#FFFFFF';

/** Branded top app bar: hamburger + logo chip + right-side action icons. */
export const AppHeader: React.FC<Props> = ({ onMenu, actions = [], showLogo = true }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 12, backgroundColor: NAVY }]}>
      <StatusBar barStyle="light-content" backgroundColor={NAVY} />

      <View style={styles.left}>
        {onMenu && (
          <Pressable
            onPress={onMenu}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Open menu">
            <Icon name="menu" size={26} color={ON_NAVY} />
          </Pressable>
        )}
        {showLogo && (
          <View style={styles.logoChip}>
            <BrandLogo width={108} />
          </View>
        )}
      </View>

      <View style={styles.right}>
        {actions.map(a => (
          <Pressable
            key={a.icon}
            onPress={a.onPress}
            hitSlop={10}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={a.accessibilityLabel}>
            <Icon name={a.icon} size={25} color={ON_NAVY} />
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
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  iconBtn: { padding: 6 },
});
