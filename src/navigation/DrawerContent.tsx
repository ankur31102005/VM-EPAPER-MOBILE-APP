import React from 'react';
import { View, Text, Pressable, StyleSheet, Switch, ScrollView } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { APP_NAME } from '@constants/config';
import { ROUTES } from '@constants/routes';
import { useT } from '@/i18n/useT';
import { useProfile } from '@hooks/useProfile';
import { GradientBackground, BRAND_GRADIENT } from '@components/common/GradientBackground';

interface MenuItem {
  route: string;
  /** i18n key resolved with t() at render time. */
  label: string;
  icon: string;
  color: string;
}

// Shortcuts shown as the coloured badge row under the profile banner.
const QUICK: MenuItem[] = [
  { route: ROUTES.Downloads, label: 'action.offline', icon: 'download', color: '#EF4444' },
  { route: ROUTES.Bookmarks, label: 'action.bookmarks', icon: 'bookmark', color: '#22C55E' },
  { route: ROUTES.Notifications, label: 'action.notifications', icon: 'bell', color: '#3B82F6' },
];

// Main navigation list — each row gets a white circular icon badge.
const MENU: MenuItem[] = [
  { route: 'HomeStack', label: 'nav.home', icon: 'home-variant', color: '#1D4ED8' },
  { route: ROUTES.LatestNews, label: 'action.latestNews', icon: 'newspaper-variant', color: '#DC2626' },
  { route: ROUTES.EditionList, label: 'nav.allEditions', icon: 'calendar-month', color: '#7C3AED' },
  { route: ROUTES.Settings, label: 'nav.settings', icon: 'cog', color: '#475569' },
  { route: ROUTES.About, label: 'nav.about', icon: 'information', color: '#059669' },
];

/** Circular white icon badge (the "white-washed" look from the reference). */
const Badge: React.FC<{ icon: string; color: string; size?: number }> = ({ icon, color, size = 44 }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, borderColor: theme.colors.border },
      ]}>
      <Icon name={icon} size={size * 0.5} color={color} />
    </View>
  );
};

/** aaj.in-style drawer: profile banner, dark-mode toggle, quick actions + menu. */
export const DrawerContent: React.FC<DrawerContentComponentProps> = props => {
  const { theme, setMode } = useTheme();
  const t = useT();
  const profile = useProfile();
  const insets = useSafeAreaInsets();
  const activeRoute = props.state.routeNames[props.state.index];

  const displayName = profile.name.trim();
  const initials = displayName
    ? displayName.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : '';

  const isDark = theme.dark;
  const go = (route: string) => {
    props.navigation.closeDrawer();
    props.navigation.navigate(route as never);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.surface }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 12 }}>
        {/* Profile banner */}
        <View style={[styles.banner, { backgroundColor: theme.colors.primary, paddingTop: insets.top + 16 }]}>
          <GradientBackground colors={BRAND_GRADIENT} />
          <Pressable
            onPress={() => props.navigation.closeDrawer()}
            hitSlop={12}
            style={styles.close}
            accessibilityLabel="Close menu">
            <Icon name="close" size={26} color="#FFFFFF" />
          </Pressable>

          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              {initials ? (
                <Text style={styles.avatarInitials}>{initials}</Text>
              ) : (
                <Icon name="account" size={44} color="#9AA4B2" />
              )}
            </View>
            <View style={{ flexShrink: 1 }}>
              <Text style={[styles.hi, { color: '#FFFFFF' }]}>{t('drawer.hi')}</Text>
              <Text style={[styles.guest, { color: '#FFFFFF' }]} numberOfLines={1}>
                {displayName || t('drawer.guest')}
              </Text>
            </View>
          </View>

          <View style={styles.authRow}>
            <Pressable
              onPress={() => go(ROUTES.Profile)}
              android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
              style={[styles.authBtn, { backgroundColor: '#FFFFFF' }]}>
              <Icon name="account-edit-outline" size={17} color="#111827" />
              <Text style={[styles.authText, { color: '#111827' }]}>{t('drawer.editProfile')}</Text>
            </Pressable>
          </View>
        </View>

        {/* Dark mode toggle */}
        <View style={styles.darkRow}>
          <Text style={[styles.darkLabel, { color: theme.colors.textPrimary }]}>{t('drawer.darkMode')}</Text>
          <Switch
            value={isDark}
            onValueChange={v => setMode(v ? 'dark' : 'light')}
            trackColor={{ false: '#CBD5E1', true: theme.colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Tri-colour divider bar */}
        <View style={styles.colorBar}>
          <View style={[styles.colorSeg, { backgroundColor: '#F0A0A0' }]} />
          <View style={[styles.colorSeg, { backgroundColor: '#A7D8A0' }]} />
          <View style={[styles.colorSeg, { backgroundColor: '#A9C0E8' }]} />
        </View>

        {/* Quick actions */}
        <View style={styles.quickRow}>
          {QUICK.map((q, i) => (
            <React.Fragment key={q.route}>
              {i > 0 && <View style={[styles.vDivider, { backgroundColor: theme.colors.border }]} />}
              <Pressable
                onPress={() => go(q.route)}
                android_ripple={{ color: theme.colors.surfaceVariant, borderless: true }}
                style={styles.quickItem}>
                <Icon name={q.icon} size={24} color={q.color} />
                <Text style={[styles.quickLabel, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                  {t(q.label)}
                </Text>
              </Pressable>
            </React.Fragment>
          ))}
        </View>

        {/* Menu list */}
        <View style={styles.menu}>
          {MENU.map(item => {
            const active = activeRoute === item.route;
            return (
              <Pressable
                key={item.route}
                onPress={() => go(item.route)}
                android_ripple={{ color: theme.colors.surfaceVariant }}
                style={[
                  styles.menuItem,
                  { borderBottomColor: theme.colors.border },
                  active && { backgroundColor: theme.colors.primaryContainer },
                ]}>
                <Badge icon={item.icon} color={item.color} />
                <Text
                  style={[
                    styles.menuLabel,
                    { color: active ? theme.colors.primary : theme.colors.textPrimary },
                    active && styles.menuLabelActive,
                  ]}>
                  {t(item.label)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.version, { color: theme.colors.textTertiary }]}>
          {APP_NAME} · v1.0.0
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: { paddingHorizontal: 20, paddingBottom: 18 },
  close: { position: 'absolute', top: 16, right: 16, zIndex: 2 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { fontSize: 30, fontWeight: '800', color: '#1E2D50' },
  hi: { fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  guest: { fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  authRow: { flexDirection: 'row', marginTop: 16 },
  authBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 10,
  },
  authText: { fontSize: 14, fontWeight: '700' },
  darkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  darkLabel: { fontSize: 16, fontWeight: '600' },
  colorBar: { flexDirection: 'row', height: 6, marginHorizontal: 16, borderRadius: 3, overflow: 'hidden' },
  colorSeg: { flex: 1, height: '100%' },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 8,
  },
  vDivider: { width: StyleSheet.hairlineWidth, height: 40 },
  quickItem: { flex: 1, alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  quickLabel: { fontSize: 12, fontWeight: '600' },
  menu: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(128,128,128,0.2)' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  badge: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  menuLabel: { fontSize: 16, fontWeight: '500' },
  menuLabelActive: { fontWeight: '700' },
  version: { textAlign: 'center', paddingVertical: 20, fontSize: 12 },
});
