import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useTheme } from '@context/ThemeContext';
import { useDebouncedValue } from '@hooks/useDebouncedValue';
import { useSearchIndex, SearchDoc } from '@hooks/useSearchIndex';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { ChipBar, ChipOption } from '@components/common/ChipBar';
import { Icon } from '@components/common/Icon';
import { EmptyState } from '@components/common/states/EmptyState';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import { LANGUAGES } from '@constants/config';
import { ROUTES } from '@constants/routes';
import type { HomeStackParamList } from '@navigation/types';
import type { LanguageName } from '@app-types/epaper';
import { createStyles } from './styles';

type Nav = NativeStackNavigationProp<HomeStackParamList>;

const SCOPES: ChipOption[] = [
  { key: 'all', label: 'All' },
  ...LANGUAGES.map(l => ({ key: l.code, label: l.english })),
];

const snippet = (content: string, q: string): string => {
  const i = content.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return content.slice(0, 120);
  const start = Math.max(0, i - 40);
  return `${start > 0 ? '…' : ''}${content.slice(start, start + 120)}…`;
};

export const SearchScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation<Nav>();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all');
  const debounced = useDebouncedValue(query.trim(), 350);
  const active = debounced.length >= 2;

  const { index, editionCount, loading } = useSearchIndex(active);

  const results = useMemo<SearchDoc[]>(() => {
    if (!active) return [];
    const q = debounced.toLowerCase();
    return index
      .filter(d => scope === 'all' || d.language === scope)
      .filter(d => d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q))
      .slice(0, 60);
  }, [active, debounced, scope, index]);

  const openArticle = useCallback(
    (doc: SearchDoc) => navigation.navigate(ROUTES.Article, { articleId: doc.article_id }),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <ScreenHeader title="Search" onBack={() => navigation.goBack()} />

      <View style={styles.searchBox}>
        <Icon name="magnify" size={22} color={theme.colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search headlines and articles…"
          placeholderTextColor={theme.colors.textTertiary}
          style={styles.input}
          autoFocus
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Icon name="close-circle" size={20} color={theme.colors.textTertiary} />
          </Pressable>
        )}
      </View>

      <ChipBar options={SCOPES} selectedKey={scope} onSelect={setScope} />

      {!active ? (
        <EmptyState
          icon="magnify"
          title="Search the ePaper"
          message={`Type at least 2 characters. Searches the ${editionCount} most recent editions.`}
        />
      ) : loading && results.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
          <Text style={styles.loadingText}>Searching editions…</Text>
        </View>
      ) : results.length === 0 ? (
        <EmptyState title="No matches" message={`Nothing found for “${debounced}”.`} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(d, i) => `${d.article_id}-${i}`}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const date = formatEditionDate(item.date);
            return (
              <Pressable
                onPress={() => openArticle(item)}
                android_ripple={{ color: theme.colors.surfaceVariant }}
                style={styles.row}>
                <View style={styles.rowHead}>
                  <Text style={styles.rowTitle} numberOfLines={2}>{item.title}</Text>
                  <LanguageBadge language={item.language as LanguageName} />
                </View>
                <Text style={styles.snippet} numberOfLines={2}>{snippet(item.content, debounced)}</Text>
                <Text style={styles.meta}>
                  {item.category ? `${item.category} · ` : ''}{date.full} · Page {item.page_number}
                </Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
};
