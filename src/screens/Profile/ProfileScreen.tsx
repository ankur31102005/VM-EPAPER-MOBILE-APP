import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import {
  useNavigation,
  useFocusEffect,
  DrawerActions,
} from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { useHistory } from '@hooks/useHistory';
import { useBookmarks } from '@hooks/useBookmarks';
import { downloadManager } from '@services/storage/downloadManager';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { BrandLogo } from '@components/common/BrandLogo';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { EmptyState } from '@components/common/states/EmptyState';
import { formatEditionDate } from '@utils/date';
import { ROUTES } from '@constants/routes';

export const ProfileScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const history = useHistory();
  const { bookmarks } = useBookmarks();
  const [downloadCount, setDownloadCount] = useState(0);

  useFocusEffect(
    useCallback(() => setDownloadCount(downloadManager.list().length), []),
  );

  const stats = [
    { label: 'Editions read', value: history.length, icon: 'book-open-variant' },
    { label: 'Bookmarks', value: bookmarks.length, icon: 'bookmark' },
    { label: 'Downloads', value: downloadCount, icon: 'download' },
  ];

  const openReader = (date: string, language: any) =>
    navigation.navigate('HomeStack', { screen: 'Reader', params: { date, language } });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title="Profile"
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
        actions={[{ icon: 'cog-outline', onPress: () => navigation.navigate(ROUTES.Settings), accessibilityLabel: 'Settings' }]}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Identity card */}
        <View style={[styles.card, { backgroundColor: theme.colors.primary }]}>
          <View style={styles.avatar}>
            <BrandLogo width={120} variant="onDark" />
          </View>
          <Text style={[styles.name, { color: theme.colors.onPrimary }]}>Guest Reader</Text>
          <Text style={[styles.sub, { color: theme.colors.onPrimary }]}>Vidyarthi Mitra ePaper</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {stats.map(s => (
            <View key={s.label} style={[styles.stat, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Icon name={s.icon} size={22} color={theme.colors.accent} />
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Recent reading */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Recent Reading</Text>
        {history.length === 0 ? (
          <EmptyState icon="history" title="No reading history yet" message="Editions you open appear here." />
        ) : (
          history.slice(0, 6).map(item => {
            const date = formatEditionDate(item.date);
            return (
              <Pressable
                key={`${item.date}-${item.language}`}
                onPress={() => openReader(item.date, item.language)}
                android_ripple={{ color: theme.colors.surfaceVariant }}
                style={[styles.historyRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                <RemoteImage uri={item.previewUrl} style={styles.thumb} radius={6} />
                <View style={styles.historyInfo}>
                  <Text style={[styles.historyDate, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                    {date.full}
                  </Text>
                  <Text style={[styles.historyMeta, { color: theme.colors.textSecondary }]}>
                    Opened {formatEditionDate(new Date(item.openedAt).toISOString().slice(0, 10)).relative}
                  </Text>
                </View>
                <LanguageBadge language={item.language} />
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  card: { alignItems: 'center', borderRadius: 18, padding: 24, gap: 6 },
  avatar: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
  },
  name: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 13, opacity: 0.85 },
  statsRow: { flexDirection: 'row', gap: 12 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 4 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  thumb: { width: 40, height: 54 },
  historyInfo: { flex: 1, gap: 2 },
  historyDate: { fontSize: 14, fontWeight: '700' },
  historyMeta: { fontSize: 12 },
});
