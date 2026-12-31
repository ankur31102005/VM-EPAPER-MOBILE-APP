import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import { useTheme } from '@context/ThemeContext';
import { useLanguage } from '@context/LanguageContext';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { Icon } from '@components/common/Icon';
import { Toast, ToastType } from '@components/common/Toast';
import { TtsSettingsSheet } from '@components/article/TtsSettingsSheet';
import { ttsService } from '@services/audio/ttsService';
import { prefs } from '@services/storage/storage';
import { LANGUAGES, APP_VERSION } from '@constants/config';
import { ROUTES } from '@constants/routes';
import { useT } from '@/i18n/useT';
import type { AppTheme } from '@theme/index';

export const SettingsScreen: React.FC = () => {
  const { theme } = useTheme();
  const { language } = useLanguage();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const navigation = useNavigation<any>();
  const t = useT();

  const [ttsSheet, setTtsSheet] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: ToastType }>({
    visible: false,
    message: '',
    type: 'success',
  });
  const showToast = (message: string, type: ToastType = 'success') =>
    setToast({ visible: true, message, type });

  const langLabel = LANGUAGES.find(l => l.code === language)?.english ?? '—';

  const onClearCache = () =>
    Alert.alert(t('settings.clearCache'), t('settings.clearCacheConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.clearCache'),
        style: 'destructive',
        onPress: async () => {
          await ttsService.clearCache();
          FastImage.clearMemoryCache();
          FastImage.clearDiskCache();
          showToast(t('settings.cacheCleared'), 'success');
        },
      },
    ]);

  const onLogout = () =>
    Alert.alert(t('settings.logout'), t('settings.logoutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.logout'),
        style: 'destructive',
        onPress: () => {
          prefs.setProfile({ name: '', email: '', mobile: '' });
          showToast(t('settings.loggedOut'), 'info');
        },
      },
    ]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title={t('settings.title')}
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account */}
        <Group title={t('settings.account')} theme={theme}>
          <Row theme={theme} icon="account-edit" tint="#3A5F95" label={t('settings.editProfile')}
            onPress={() => navigation.navigate(ROUTES.Profile)} />
          <Row theme={theme} icon="bell-outline" tint="#F59E0B" label={t('settings.notifications')} last
            onPress={() => navigation.navigate(ROUTES.Notifications)} />
        </Group>

        {/* Preferences */}
        <Group title={t('settings.preferences')} theme={theme}>
          <Row theme={theme} icon="translate" tint="#7C3AED" label={t('settings.language')} value={langLabel}
            onPress={() => navigation.navigate('LanguageSelection', { fromSettings: true })} />
          <Row theme={theme} icon="account-voice" tint="#0891B2" label={t('settings.tts')} last
            onPress={() => setTtsSheet(true)} />
        </Group>

        {/* Storage */}
        <Group title={t('settings.storage')} theme={theme}>
          <Row theme={theme} icon="broom" tint="#059669" label={t('settings.clearCache')} last
            onPress={onClearCache} />
        </Group>

        {/* About */}
        <Group title={t('settings.about')} theme={theme}>
          <Row theme={theme} icon="information-outline" tint="#475569" label={t('settings.version')}
            value={`v${APP_VERSION}`} last />
        </Group>

        {/* Logout */}
        <Pressable
          onPress={onLogout}
          android_ripple={{ color: theme.colors.surfaceVariant }}
          style={[styles.logout, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Icon name="logout" size={20} color={theme.colors.error} />
          <Text style={[styles.logoutText, { color: theme.colors.error }]}>{t('settings.logout')}</Text>
        </Pressable>

        <Text style={[styles.footer, { color: theme.colors.textTertiary }]}>
          Vidyarthi Mitra ePaper · v{APP_VERSION}
        </Text>
      </ScrollView>

      <TtsSettingsSheet visible={ttsSheet} onClose={() => setTtsSheet(false)} />
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast(s => ({ ...s, visible: false }))}
      />
    </View>
  );
};

const Group: React.FC<{ title: string; theme: AppTheme; children: React.ReactNode }> = ({ title, theme, children }) => (
  <View style={{ gap: 8 }}>
    <Text style={[gStyles.groupTitle, { color: theme.colors.textSecondary }]}>{title.toUpperCase()}</Text>
    <View style={[gStyles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      {children}
    </View>
  </View>
);

const Row: React.FC<{
  theme: AppTheme;
  icon: string;
  tint: string;
  label: string;
  value?: string;
  last?: boolean;
  onPress?: () => void;
}> = ({ theme, icon, tint, label, value, last, onPress }) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    android_ripple={{ color: theme.colors.surfaceVariant }}
    style={[gStyles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border }]}>
    <View style={[gStyles.badge, { backgroundColor: `${tint}1A` }]}>
      <Icon name={icon} size={19} color={tint} />
    </View>
    <Text style={[gStyles.label, { color: theme.colors.textPrimary }]}>{label}</Text>
    {!!value && <Text style={[gStyles.value, { color: theme.colors.textSecondary }]}>{value}</Text>}
    {!!onPress && <Icon name="chevron-right" size={20} color={theme.colors.textTertiary} />}
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 20 },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 4,
  },
  logoutText: { fontSize: 15, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: 12, marginTop: 6 },
});

const gStyles = StyleSheet.create({
  groupTitle: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginLeft: 4 },
  card: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 14 },
  badge: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 15, fontWeight: '600' },
  value: { fontSize: 14, marginRight: 4 },
});

