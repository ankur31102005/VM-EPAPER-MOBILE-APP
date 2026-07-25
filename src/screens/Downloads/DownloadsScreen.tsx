import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useNavigation,
  useFocusEffect,
  DrawerActions,
} from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { downloadManager } from '@services/storage/downloadManager';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { EmptyState } from '@components/common/states/EmptyState';
import { formatEditionDate } from '@utils/date';
import type { DownloadedEdition } from '@app-types/reader';

export const DownloadsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [items, setItems] = useState<DownloadedEdition[]>([]);

  const reload = useCallback(() => setItems(downloadManager.list()), []);
  useFocusEffect(reload);

  const openReader = (edition: DownloadedEdition) =>
    navigation.navigate('HomeStack', {
      screen: 'Reader',
      params: { date: edition.date, language: edition.language },
    });

  const confirmDelete = (edition: DownloadedEdition) =>
    Alert.alert('Remove download', `Delete ${edition.name} · ${edition.date}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await downloadManager.remove(edition.date, edition.language);
          reload();
        },
      },
    ]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
        <Pressable onPress={() => navigation.dispatch(DrawerActions.openDrawer())} hitSlop={10} style={styles.menuBtn}>
          <Icon name="menu" size={26} color={theme.colors.onSurface} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>Downloads</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={e => `${e.date}-${e.language}`}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="download-off-outline"
            title="No downloads yet"
            message="Downloaded editions appear here for offline reading."
          />
        }
        renderItem={({ item }) => {
          const date = formatEditionDate(item.date);
          return (
            <Pressable
              onPress={() => openReader(item)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <RemoteImage uri={item.pages[0]?.localPath} style={styles.cover} radius={8} />
              <View style={styles.info}>
                <View style={styles.titleRow}>
                  <Text style={[styles.name, { color: theme.colors.textPrimary }]} numberOfLines={1}>
                    {date.full}
                  </Text>
                  <LanguageBadge language={item.language} />
                </View>
                <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>
                  {item.totalPages} pages · Downloaded {formatEditionDate(new Date(item.downloadedAt).toISOString().slice(0, 10)).relative}
                </Text>
              </View>
              <Pressable onPress={() => confirmDelete(item)} hitSlop={10} style={styles.deleteBtn}>
                <Icon name="trash-can-outline" size={22} color={theme.colors.error} />
              </Pressable>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuBtn: { padding: 6 },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cover: { width: 52, height: 72 },
  info: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  meta: { fontSize: 12 },
  deleteBtn: { padding: 6 },
});
