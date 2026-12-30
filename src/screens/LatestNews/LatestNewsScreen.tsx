import React, { useState } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet, Linking, RefreshControl } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { useNews } from '@hooks/useNews';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { ChipBar } from '@components/common/ChipBar';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { Skeleton } from '@components/common/states/Skeleton';
import { ErrorState } from '@components/common/states/ErrorState';
import { EmptyState } from '@components/common/states/EmptyState';
import { NEWS_CATEGORIES } from '@app-types/news';

const formatNewsDate = (iso: string): string => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const diff = Date.now() - d.getTime();
  const hrs = Math.floor(diff / 3600000);
  if (hrs < 1) return 'Just now';
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
};

export const LatestNewsScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [category, setCategory] = useState('all');
  const news = useNews(category);

  const open = (link: string) => Linking.openURL(link).catch(() => undefined);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title="Latest News"
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
      />
      <ChipBar options={[...NEWS_CATEGORIES]} selectedKey={category} onSelect={setCategory} />

      {news.isLoading ? (
        <View style={styles.list}>
          {[0, 1, 2, 3].map(i => (
            <Skeleton key={i} height={96} radius={12} />
          ))}
        </View>
      ) : news.isError ? (
        <ErrorState error={news.error} onRetry={news.refetch} />
      ) : (
        <FlatList
          data={news.data ?? []}
          keyExtractor={(item, i) => `${item.link}-${i}`}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={news.isRefetching}
              onRefresh={news.refetch}
              colors={[theme.colors.accent]}
              tintColor={theme.colors.accent}
            />
          }
          ListEmptyComponent={<EmptyState icon="newspaper-variant-outline" title="No news right now" message="Check back soon." />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => open(item.link)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              {!!item.image && <RemoteImage uri={item.image} style={styles.thumb} radius={8} />}
              <View style={styles.body}>
                <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
                  {item.title}
                </Text>
                {!!item.desc && (
                  <Text style={[styles.desc, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                    {item.desc}
                  </Text>
                )}
                <View style={styles.metaRow}>
                  <Text style={[styles.meta, { color: theme.colors.textTertiary }]} numberOfLines={1}>
                    {item.source || 'News'}{item.date ? ` · ${formatNewsDate(item.date)}` : ''}
                  </Text>
                  <Icon name="open-in-new" size={15} color={theme.colors.textTertiary} />
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  thumb: { width: 84, height: 84 },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  desc: { fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  meta: { fontSize: 12, flex: 1 },
});
