import React, { useCallback } from 'react';
import {
  View,
  ScrollView,
  FlatList,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useTheme } from '@context/ThemeContext';
import { useLatestEdition } from '@hooks/useLatestEdition';
import { useEditions } from '@hooks/useEditions';
import { AppHeader } from '@components/common/AppHeader';
import { SectionHeader } from '@components/home/SectionHeader';
import { TodayHero } from '@components/home/TodayHero';
import { LanguageGrid } from '@components/home/LanguageGrid';
import { EditionCard } from '@components/home/EditionCard';
import { QuickAccess, QuickAction } from '@components/home/QuickAccess';
import { Skeleton } from '@components/common/states/Skeleton';
import { ErrorState } from '@components/common/states/ErrorState';
import { EmptyState } from '@components/common/states/EmptyState';
import { ROUTES } from '@constants/routes';
import type { HomeStackParamList } from '@navigation/types';
import type { LanguageName } from '@app-types/epaper';
import { createStyles } from './styles';

type Nav = NativeStackNavigationProp<HomeStackParamList>;

export const HomeScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { width } = useWindowDimensions();
  const navigation = useNavigation<Nav>();

  const latest = useLatestEdition();
  const editions = useEditions();

  const refreshing = latest.isRefetching || editions.isRefetching;
  const onRefresh = useCallback(() => {
    latest.refetch();
    editions.refetch();
  }, [latest, editions]);

  const openReader = useCallback(
    (date: string, language: LanguageName, startPage?: number) =>
      navigation.navigate(ROUTES.Reader, { date, language, startPage }),
    [navigation],
  );

  const onSelectLanguage = useCallback(
    (language: LanguageName) => {
      const match = editions.data?.find(e => e.language === language);
      if (match) openReader(match.date, language);
      else navigation.navigate(ROUTES.EditionList);
    },
    [editions.data, navigation, openReader],
  );

  const quickActions: QuickAction[] = [
    { key: 'search', label: 'Search', icon: 'magnify', onPress: () => navigation.navigate(ROUTES.Search) },
    { key: 'downloads', label: 'Downloads', icon: 'download-outline', onPress: () => navigation.navigate(ROUTES.Downloads as never) },
    { key: 'bookmarks', label: 'Bookmarks', icon: 'bookmark-outline', onPress: () => navigation.navigate(ROUTES.Bookmarks as never) },
    { key: 'editions', label: 'All Editions', icon: 'calendar-month-outline', onPress: () => navigation.navigate(ROUTES.EditionList) },
  ];

  return (
    <View style={styles.container}>
      <AppHeader
        onMenu={() => navigation.dispatch(DrawerActions.openDrawer())}
        actions={[
          { icon: 'magnify', onPress: () => navigation.navigate(ROUTES.Search), accessibilityLabel: 'Search' },
          { icon: 'bell-outline', onPress: () => navigation.navigate(ROUTES.Notifications as never), accessibilityLabel: 'Notifications' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.accent]}
            tintColor={theme.colors.accent}
          />
        }>
        {/* Quick access */}
        <QuickAccess actions={quickActions} />

        {/* Today's ePaper */}
        <View style={styles.section}>
          <SectionHeader title="Today's ePaper" />
          {latest.isLoading ? (
            <Skeleton height={280} radius={16} />
          ) : latest.isError ? (
            <ErrorState error={latest.error} onRetry={latest.refetch} compact />
          ) : latest.data ? (
            <TodayHero
              edition={latest.data}
              onRead={() => openReader(latest.data!.date, latest.data!.language)}
            />
          ) : (
            <EmptyState title="No edition published yet" message="Please check back soon." />
          )}
        </View>

        {/* Languages */}
        <View style={styles.section}>
          <SectionHeader title="Choose Language" />
          <LanguageGrid onSelect={onSelectLanguage} />
        </View>

        {/* Recent editions */}
        <View style={styles.section}>
          <SectionHeader
            title="Recent Editions"
            actionLabel="See all"
            onAction={() => navigation.navigate(ROUTES.EditionList)}
          />
          {editions.isLoading ? (
            <View style={styles.rail}>
              {[0, 1, 2].map(i => (
                <Skeleton key={i} width={140} height={220} radius={12} />
              ))}
            </View>
          ) : editions.isError ? (
            <ErrorState error={editions.error} onRetry={editions.refetch} compact />
          ) : editions.data && editions.data.length > 0 ? (
            <FlatList
              horizontal
              data={editions.data.slice(0, 12)}
              keyExtractor={item => `${item.date}-${item.language}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.rail}
              renderItem={({ item }) => (
                <EditionCard
                  edition={item}
                  width={Math.min(150, width * 0.4)}
                  onPress={() => openReader(item.date, item.language)}
                />
              )}
            />
          ) : (
            <EmptyState title="No editions found" />
          )}
        </View>
      </ScrollView>
    </View>
  );
};
