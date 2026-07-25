import React, { useMemo, useState, useCallback } from 'react';
import { View, FlatList, RefreshControl, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useTheme } from '@context/ThemeContext';
import { useEditions } from '@hooks/useEditions';
import { ScreenHeader } from '@components/common/ScreenHeader';
import { ChipBar, ChipOption } from '@components/common/ChipBar';
import { EditionCard } from '@components/home/EditionCard';
import { Skeleton } from '@components/common/states/Skeleton';
import { ErrorState } from '@components/common/states/ErrorState';
import { EmptyState } from '@components/common/states/EmptyState';
import { LANGUAGES } from '@constants/config';
import { ROUTES } from '@constants/routes';
import type { HomeStackParamList } from '@navigation/types';
import type { LanguageName } from '@app-types/epaper';
import { createStyles } from './styles';

type Nav = NativeStackNavigationProp<HomeStackParamList>;

const FILTERS: ChipOption[] = [
  { key: 'all', label: 'All' },
  ...LANGUAGES.map(l => ({ key: l.code, label: l.english })),
];

const COLUMNS = 2;

export const EditionListScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { width } = useWindowDimensions();
  const navigation = useNavigation<Nav>();

  const [filter, setFilter] = useState('all');
  const language = filter === 'all' ? undefined : (filter as LanguageName);
  const editions = useEditions(language);

  const cardWidth = useMemo(
    () => (width - theme.spacing.lg * 2 - theme.spacing.md * (COLUMNS - 1)) / COLUMNS,
    [width, theme.spacing.lg, theme.spacing.md],
  );

  const openReader = useCallback(
    (date: string, lang: LanguageName) =>
      navigation.navigate(ROUTES.Reader, { date, language: lang }),
    [navigation],
  );

  return (
    <View style={styles.container}>
      <ScreenHeader title="All Editions" onBack={() => navigation.goBack()} />
      <ChipBar options={FILTERS} selectedKey={filter} onSelect={setFilter} fill />

      {editions.isLoading ? (
        <View style={styles.grid}>
          {[0, 1, 2, 3].map(i => (
            <Skeleton key={i} width={cardWidth} height={230} radius={12} />
          ))}
        </View>
      ) : editions.isError ? (
        <ErrorState error={editions.error} onRetry={editions.refetch} />
      ) : (
        <FlatList
          data={editions.data ?? []}
          key={COLUMNS}
          numColumns={COLUMNS}
          keyExtractor={item => `${item.date}-${item.language}`}
          columnWrapperStyle={styles.column}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={editions.isRefetching}
              onRefresh={editions.refetch}
              colors={[theme.colors.accent]}
              tintColor={theme.colors.accent}
            />
          }
          ListEmptyComponent={
            <EmptyState title="No editions found" message="Try a different language filter." />
          }
          renderItem={({ item }) => (
            <EditionCard
              edition={item}
              width={cardWidth}
              onPress={() => openReader(item.date, item.language)}
            />
          )}
        />
      )}
    </View>
  );
};
