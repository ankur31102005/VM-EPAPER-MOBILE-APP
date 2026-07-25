import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';

import { useTheme } from '@context/ThemeContext';
import { useBookmarks } from '@hooks/useBookmarks';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { EmptyState } from '@components/common/states/EmptyState';
import { formatEditionDate } from '@utils/date';
import type { Bookmark } from '@app-types/bookmarks';

export const BookmarksScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { bookmarks, remove } = useBookmarks();

  const open = (bm: Bookmark) => {
    if (bm.type === 'article') {
      navigation.navigate('HomeStack', { screen: 'Article', params: { articleId: bm.id } });
    } else {
      navigation.navigate('HomeStack', {
        screen: 'Reader',
        params: { date: bm.date, language: bm.language, startPage: bm.page_number },
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScreenHeader
        title="Bookmarks"
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
      />

      <FlatList
        data={bookmarks}
        keyExtractor={b => b.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="bookmark-outline"
            title="No bookmarks yet"
            message="Save articles and pages to find them here."
          />
        }
        renderItem={({ item }) => {
          const date = formatEditionDate(item.date);
          const isArticle = item.type === 'article';
          return (
            <Pressable
              onPress={() => open(item)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <View style={[styles.iconWrap, { backgroundColor: theme.colors.primaryContainer }]}>
                {item.type === 'page' && item.previewUrl ? (
                  <RemoteImage uri={item.previewUrl} style={styles.thumb} radius={8} />
                ) : (
                  <Icon
                    name={isArticle ? 'text-box-outline' : 'file-image-outline'}
                    size={24}
                    color={theme.colors.primary}
                  />
                )}
              </View>
              <View style={styles.info}>
                <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
                  {isArticle ? item.title : `Page ${item.page_number}`}
                </Text>
                <View style={styles.metaRow}>
                  <Text style={[styles.meta, { color: theme.colors.textSecondary }]}>
                    {isArticle ? 'Article · ' : 'Page · '}{date.full}
                  </Text>
                  {item.language && <LanguageBadge language={item.language} />}
                </View>
              </View>
              <Pressable onPress={() => remove(item.id)} hitSlop={10} style={styles.removeBtn} accessibilityLabel="Remove bookmark">
                <Icon name="bookmark-remove-outline" size={22} color={theme.colors.error} />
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
  list: { padding: 16, gap: 12, flexGrow: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumb: { width: 48, height: 48 },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { fontSize: 12 },
  removeBtn: { padding: 6 },
});
