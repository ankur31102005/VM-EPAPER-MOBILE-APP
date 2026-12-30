import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { useLanguage } from '@context/LanguageContext';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { Icon } from '@components/common/Icon';
import { Toast, ToastType } from '@components/common/Toast';
import { GradientBackground, BRAND_GRADIENT } from '@components/common/GradientBackground';
import { prefs } from '@services/storage/storage';
import { LANGUAGES } from '@constants/config';
import { useT } from '@/i18n/useT';
import type { LanguageName } from '@app-types/epaper';
import type { AppTheme } from '@theme/index';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
};

export const ProfileScreen: React.FC = () => {
  const { theme } = useTheme();
  const { language, setLanguage } = useLanguage();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const navigation = useNavigation<any>();
  const t = useT();

  const stored = prefs.getProfile();
  const [name, setName] = useState(stored.name);
  const [email, setEmail] = useState(stored.email);
  const [mobile, setMobile] = useState(stored.mobile);
  const [prefLang, setPrefLang] = useState<LanguageName>((language ?? 'English') as LanguageName);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: ToastType }>({
    visible: false,
    message: '',
    type: 'success',
  });
  const showToast = (message: string, type: ToastType) => setToast({ visible: true, message, type });

  const onSave = async () => {
    if (!name.trim()) return showToast(t('profile.nameRequired'), 'error');
    if (email.trim() && !EMAIL_RE.test(email.trim())) return showToast(t('profile.invalidEmail'), 'error');
    if (mobile.trim() && !/^\d{10}$/.test(mobile.trim())) return showToast(t('profile.invalidMobile'), 'error');

    setSaving(true);
    try {
      // Brief delay so the saving indicator is visible for local writes.
      await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
      prefs.setProfile({ name: name.trim(), email: email.trim(), mobile: mobile.trim() });
      if (prefLang !== language) setLanguage(prefLang);
      showToast(t('profile.saved'), 'success');
    } catch {
      showToast(t('article.audioError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const styles = createStyles(theme);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader title={t('profile.title')} onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {/* Profile photo */}
          <View style={styles.photoWrap}>
            <View style={styles.avatar}>
              <GradientBackground colors={BRAND_GRADIENT} />
              <Text style={[styles.initials, { color: '#FFFFFF' }]}>{initialsOf(name)}</Text>
            </View>
            <Pressable
              onPress={() => showToast(t('profile.photoSoon'), 'info')}
              android_ripple={{ color: theme.colors.surfaceVariant, borderless: true }}
              style={[styles.camera, { backgroundColor: theme.colors.accent, borderColor: theme.colors.background }]}
              accessibilityLabel="Change photo">
              <Icon name="camera" size={16} color={theme.colors.onAccent} />
            </Pressable>
          </View>
          <Text style={[styles.photoHint, { color: theme.colors.textTertiary }]}>
            {name.trim() || t('profile.guest')}
          </Text>

          {/* Fields */}
          <Field theme={theme} label={t('profile.fullName')} icon="account-outline">
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('profile.fullName')}
              placeholderTextColor={theme.colors.textTertiary}
              style={[styles.input, { color: theme.colors.textPrimary }]}
            />
          </Field>

          <Field theme={theme} label={t('profile.email')} icon="email-outline">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, { color: theme.colors.textPrimary }]}
            />
          </Field>

          <Field theme={theme} label={t('profile.mobile')} icon="phone-outline">
            <TextInput
              value={mobile}
              onChangeText={s => setMobile(s.replace(/[^\d]/g, ''))}
              placeholder="10-digit mobile"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="phone-pad"
              maxLength={10}
              style={[styles.input, { color: theme.colors.textPrimary }]}
            />
          </Field>

          {/* Preferred language */}
          <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
            {t('profile.preferredLanguage')}
          </Text>
          <View style={styles.langRow}>
            {LANGUAGES.map(l => {
              const active = prefLang === l.code;
              return (
                <Pressable
                  key={l.code}
                  onPress={() => setPrefLang(l.code as LanguageName)}
                  android_ripple={{ color: theme.colors.surfaceVariant }}
                  style={[
                    styles.langChip,
                    {
                      backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                      borderColor: active ? theme.colors.primary : theme.colors.border,
                    },
                  ]}>
                  <Text style={[styles.langText, { color: active ? theme.colors.onPrimary : theme.colors.textPrimary }]}>
                    {l.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Save */}
          <Pressable
            onPress={onSave}
            disabled={saving}
            android_ripple={{ color: theme.colors.onPrimary }}
            style={[styles.saveBtn, { backgroundColor: theme.colors.primary, opacity: saving ? 0.8 : 1 }]}>
            {saving ? (
              <ActivityIndicator size="small" color={theme.colors.onPrimary} />
            ) : (
              <Icon name="content-save-outline" size={19} color={theme.colors.onPrimary} />
            )}
            <Text style={[styles.saveText, { color: theme.colors.onPrimary }]}>{t('profile.save')}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast(s => ({ ...s, visible: false }))}
      />
    </View>
  );
};

const Field: React.FC<{ theme: AppTheme; label: string; icon: string; children: React.ReactNode }> = ({
  theme,
  label,
  icon,
  children,
}) => (
  <View style={{ gap: 7 }}>
    <Text style={[fStyles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
    <View style={[fStyles.box, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <Icon name={icon} size={20} color={theme.colors.textSecondary} />
      {children}
    </View>
  </View>
);

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    container: { flex: 1 },
    flex: { flex: 1 },
    content: { padding: 20, paddingBottom: 48, gap: 16 },
    photoWrap: { alignSelf: 'center', marginTop: 8 },
    avatar: {
      width: 96,
      height: 96,
      borderRadius: 48,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      elevation: 3,
      shadowColor: '#0B1A2C',
      shadowOpacity: 0.15,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
    },
    initials: { fontSize: 34, fontWeight: '800' },
    camera: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 3,
      alignItems: 'center',
      justifyContent: 'center',
    },
    photoHint: { alignSelf: 'center', fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 4 },
    fieldLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
    input: { flex: 1, fontSize: 15.5, paddingVertical: 0, fontWeight: '500' },
    langRow: { flexDirection: 'row', gap: 10 },
    langChip: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1.5,
    },
    langText: { fontSize: 14, fontWeight: '700' },
    saveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      paddingVertical: 15,
      borderRadius: 14,
      marginTop: 8,
      elevation: 2,
    },
    saveText: { fontSize: 15.5, fontWeight: '800', letterSpacing: 0.3 },
  });

const fStyles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    height: 52,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
