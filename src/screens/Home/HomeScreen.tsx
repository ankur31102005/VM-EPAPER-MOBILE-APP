import React, { useCallback, useState } from 'react';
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
import { useHistory } from '@hooks/useHistory';
import { AppHeader } from '@components/common/AppHeader';
import { SectionHeader } from '@components/home/SectionHeader';
import { TodayHero } from '@components/home/TodayHero';
import { ContinueReading } from '@components/home/ContinueReading';
import { LanguageGrid } from '@components/home/LanguageGrid';
import { EditionCard } from '@components/home/EditionCard';
import { QuickAccess, QuickAction } from '@components/home/QuickAccess';
import { DatePickerSheet } from '@components/home/DatePickerSheet';
import { AdBanner } from '@components/ads/AdBanner';
import { Skeleton } from '@components/common/states/Skeleton';
import { ErrorState } from '@components/common/states/ErrorState';
import { EmptyState } from '@components/common/states/EmptyState';
import { ROUTES } from '@constants/routes';
import { useT } from '@/i18n/useT';
import type { HomeStackParamList } from '@navigation/types';
import type { LanguageName } from '@app-types/epaper';
import { createStyles } from './styles';

type Nav = NativeStackNavigationProp<HomeStackParamList>;

export const HomeScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { width } = useWindowDimensions();
  const navigation = useNavigation<Nav>();
  const t = useT();

  const latest = useLatestEdition();
  const editions = useEditions();
  const history = useHistory();

  const [datePickerVisible, setDatePickerVisible] = useState(false);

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

  // Search already lives in the header (top magnify icon). Four shortcuts:
  // Latest News · By Date · Download · Bookmarks.
  const quickActions: QuickAction[] = [
    { key: 'news', label: t('action.latestNews'), icon: 'newspaper-variant-outline', onPress: () => navigation.navigate(ROUTES.LatestNews as never) },
    { key: 'byDate', label: t('action.byDate'), icon: 'calendar-blank-outline', onPress: () => setDatePickerVisible(true) },
    { key: 'download', label: t('action.download'), icon: 'download-outline', onPress: () => navigation.navigate(ROUTES.Downloads as never) },
    { key: 'bookmarks', label: t('action.bookmarks'), icon: 'bookmark-outline', onPress: () => navigation.navigate(ROUTES.Bookmarks as never) },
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
        {/* Home Top ad slot (renders nothing when there is no ad) */}
        <AdBanner position="home_top" />

        {/* Today's edition is the primary reading action on the home screen. */}
        <View style={styles.section}>
          <SectionHeader title={t('home.today')} />
          {latest.isLoading ? (
            <View style={styles.heroSkeleton}>
              <Skeleton height={340} radius={2} />
              <Skeleton width="55%" height={18} radius={6} />
              <Skeleton width="80%" height={13} radius={6} />
            </View>
          ) : latest.isError ? (
            <ErrorState error={latest.error} onRetry={latest.refetch} compact />
          ) : latest.data ? (
            <TodayHero
              edition={latest.data}
              onRead={() => openReader(latest.data!.date, latest.data!.language)}
            />
          ) : (
            <EmptyState title={t('state.noEdition')} message={t('state.checkBack')} />
          )}
        </View>

        <View>
          <QuickAccess actions={quickActions} />
        </View>

        <View style={styles.section}>
          <SectionHeader title={t('home.chooseLanguage')} />
          <LanguageGrid onSelect={onSelectLanguage} />
        </View>

        {/* Home Middle ad slot (renders nothing when there is no ad) */}
        <AdBanner position="home_middle" />

        {/* Continue Reading */}
        {history.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title={t('home.continueReading')} />
            <ContinueReading items={history} onOpen={openReader} />
          </View>
        )}

        {/* Recent editions */}
        <View style={styles.section}>
          <SectionHeader
            title={t('home.recentEditions')}
            actionLabel={t('home.seeAll')}
            onAction={() => navigation.navigate(ROUTES.EditionList)}
          />
          {editions.isLoading ? (
            <View style={styles.rail}>
              {[0, 1, 2].map(i => (
                <Skeleton key={i} width={150} height={230} radius={2} />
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
            <EmptyState title={t('state.noEditions')} />
          )}
        </View>

        {/* Home Bottom ad slot (renders nothing when there is no ad) */}
        <AdBanner position="home_bottom" />
      </ScrollView>

      <DatePickerSheet
        visible={datePickerVisible}
        editions={editions.data ?? []}
        onPick={(date, language) => {
          setDatePickerVisible(false);
          openReader(date, language);
        }}
        onClose={() => setDatePickerVisible(false)}
      />
    </View>
  );
};

