import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { useTheme } from '@context/ThemeContext';
import { BrandLogo } from '@components/common/BrandLogo';
import { Icon } from '@components/common/Icon';
import { APP_NAME } from '@constants/config';
import { ROUTES } from '@constants/routes';

interface Item {
  route: string;
  label: string;
  icon: string;
}

const ITEMS: Item[] = [
  { route: 'HomeStack', label: 'Home', icon: 'home-outline' },
  { route: ROUTES.EditionList, label: 'All Editions', icon: 'calendar-month-outline' },
  { route: ROUTES.Bookmarks, label: 'Bookmarks', icon: 'bookmark-outline' },
  { route: ROUTES.Downloads, label: 'Downloads', icon: 'download-outline' },
  { route: ROUTES.Notifications, label: 'Notifications', icon: 'bell-outline' },
  { route: ROUTES.Profile, label: 'Profile', icon: 'account-circle-outline' },
  { route: ROUTES.Settings, label: 'Settings', icon: 'cog-outline' },
  { route: ROUTES.About, label: 'About', icon: 'information-outline' },
];

/** Branded drawer: logo header + navigation items. */
export const DrawerContent: React.FC<DrawerContentComponentProps> = props => {
  const { theme } = useTheme();
  const activeRoute = props.state.routeNames[props.state.index];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.surface }}>
      <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
        <BrandLogo width={160} variant="onDark" />
        <Text style={[styles.appName, { color: theme.colors.onPrimary }]}>
          {APP_NAME}
        </Text>
      </View>

      <DrawerContentScrollView {...props} contentContainerStyle={styles.list}>
        {ITEMS.map(item => {
          const active =
            activeRoute === item.route ||
            (item.route === 'HomeStack' && activeRoute === 'HomeStack');
          return (
            <Pressable
              key={item.route}
              onPress={() => props.navigation.navigate(item.route as never)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[
                styles.item,
                active && { backgroundColor: theme.colors.primaryContainer },
              ]}>
              <Icon
                name={item.icon}
                size={22}
                color={active ? theme.colors.primary : theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.label,
                  { color: active ? theme.colors.primary : theme.colors.textPrimary },
                  active && styles.labelActive,
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </DrawerContentScrollView>

      <Text style={[styles.version, { color: theme.colors.textTertiary }]}>
        v1.0.0
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { padding: 20, paddingTop: 48, gap: 12, alignItems: 'flex-start' },
  appName: { fontSize: 15, fontWeight: '700' },
  list: { paddingTop: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginHorizontal: 8,
    borderRadius: 10,
  },
  label: { fontSize: 15, fontWeight: '500' },
  labelActive: { fontWeight: '700' },
  version: { textAlign: 'center', padding: 16, fontSize: 12 },
});
