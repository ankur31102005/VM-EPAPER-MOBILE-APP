import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { useLanguage } from '@context/LanguageContext';
import { prefs } from '@services/storage/storage';
import { downloadManager } from '@services/storage/downloadManager';
import { bookmarkManager } from '@services/storage/bookmarkManager';
import { historyManager } from '@services/storage/historyManager';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { Icon } from '@components/common/Icon';
import { VoicePickerSheet } from '@components/article/VoicePickerSheet';
import { LANGUAGES } from '@constants/config';
import { ROUTES } from '@constants/routes';
import type { TtsVoice } from '@app-types/epaper';

const THEME_OPTIONS = [
  { key: 'system', label: 'System', icon: 'theme-light-dark' },
  { key: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { key: 'dark', label: 'Dark', icon: 'weather-night' },
] as const;

export const SettingsScreen: React.FC = () => {
  const { theme, mode, setMode } = useTheme();
  const { language } = useLanguage();
  const navigation = useNavigation<any>();

  const [voice, setVoice] = useState(prefs.getTtsVoice());
  const [voiceSheet, setVoiceSheet] = useState(false);

  const langLabel =
    LANGUAGES.find(l => l.code === language)?.english ?? 'Not set';

  const confirmClear = (title: string, message: string, action: () => void) =>
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: action },
    ]);

  const clearDownloads = () =>
    confirmClear('Clear downloads', 'Remove all offline editions?', () => {
      downloadManager.list().forEach(e => downloadManager.remove(e.date, e.language));
    });

  const clearBookmarks = () =>
    confirmClear('Clear bookmarks', 'Remove all saved bookmarks?', () => {
      bookmarkManager.list().slice().forEach(b => bookmarkManager.remove(b.id));
    });

  const clearHistory = () =>
    confirmClear('Clear reading history', 'Remove your reading history?', () =>
      historyManager.clear(),
    );

  const onVoice = (v: TtsVoice | null) => {
    const stored = v ? { id: v.id, name: v.name } : null;
    prefs.setTtsVoice(stored);
    setVoice(stored);
    setVoiceSheet(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title="Settings"
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <Section title="Appearance" theme={theme} />
        <View style={styles.segment}>
          {THEME_OPTIONS.map(opt => {
            const active = mode === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setMode(opt.key)}
                android_ripple={{ color: theme.colors.surfaceVariant }}
                style={[
                  styles.segmentItem,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                accessibilityLabel={`Theme ${opt.label}`}>
                <Icon name={opt.icon} size={20} color={active ? theme.colors.onPrimary : theme.colors.textSecondary} />
                <Text style={[styles.segmentText, { color: active ? theme.colors.onPrimary : theme.colors.textSecondary }]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Reading */}
        <Section title="Reading" theme={theme} />
        <Row
          theme={theme}
          icon="translate"
          label="Language"
          value={langLabel}
          onPress={() => navigation.navigate('LanguageSelection', { fromSettings: true })}
        />
        <Row
          theme={theme}
          icon="account-voice"
          label="Default voice"
          value={voice ? voice.name : 'Auto'}
          onPress={() => setVoiceSheet(true)}
        />

        {/* Storage */}
        <Section title="Storage" theme={theme} />
        <Row theme={theme} icon="download-off-outline" label="Clear downloads" onPress={clearDownloads} destructive />
        <Row theme={theme} icon="bookmark-off-outline" label="Clear bookmarks" onPress={clearBookmarks} destructive />
        <Row theme={theme} icon="history" label="Clear reading history" onPress={clearHistory} destructive />

        {/* About */}
        <Section title="About" theme={theme} />
        <Row theme={theme} icon="information-outline" label="About Vidyarthi Mitra" onPress={() => navigation.navigate(ROUTES.About)} />
        <Text style={[styles.version, { color: theme.colors.textTertiary }]}>Version 1.0.0</Text>
      </ScrollView>

      <VoicePickerSheet
        visible={voiceSheet}
        selectedId={voice?.id ?? null}
        onSelect={onVoice}
        onClose={() => setVoiceSheet(false)}
      />
    </View>
  );
};

const Section: React.FC<{ title: string; theme: any }> = ({ title, theme }) => (
  <Text style={[styles.section, { color: theme.colors.textSecondary }]}>{title.toUpperCase()}</Text>
);

const Row: React.FC<{
  theme: any;
  icon: string;
  label: string;
  value?: string;
  destructive?: boolean;
  onPress: () => void;
}> = ({ theme, icon, label, value, destructive, onPress }) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: theme.colors.surfaceVariant }}
    style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
    <Icon name={icon} size={22} color={destructive ? theme.colors.error : theme.colors.primary} />
    <Text style={[styles.rowLabel, { color: destructive ? theme.colors.error : theme.colors.textPrimary }]}>
      {label}
    </Text>
    {value && <Text style={[styles.rowValue, { color: theme.colors.textSecondary }]}>{value}</Text>}
    <Icon name="chevron-right" size={20} color={theme.colors.textTertiary} />
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 10 },
  section: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, marginTop: 12, marginBottom: 2 },
  segment: { flexDirection: 'row', gap: 8 },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  segmentText: { fontSize: 13, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  rowValue: { fontSize: 14 },
  version: { textAlign: 'center', marginTop: 16, fontSize: 12 },
});
