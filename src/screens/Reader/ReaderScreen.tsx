import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Share,
  Alert,
  FlatList,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useTheme } from '@context/ThemeContext';
import { useEditionByDate } from '@hooks/useEditionByDate';
import { useEditionDownload } from '@hooks/useEditionDownload';
import { useOffline } from '@hooks/useOffline';
import { useBookmarks } from '@hooks/useBookmarks';
import { epaperApi } from '@services/api/epaperApi';
import { historyManager } from '@services/storage/historyManager';
import { ZoomablePage } from '@components/reader/ZoomablePage';
import { VerticalPages } from '@components/reader/VerticalPages';
import { ThumbnailStrip } from '@components/reader/ThumbnailStrip';
import { ArticlesSheet } from '@components/reader/ArticlesSheet';
import { ErrorState } from '@components/common/states/ErrorState';
import { Icon } from '@components/common/Icon';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import type { HomeStackParamList } from '@navigation/types';
import type { ReaderPage } from '@app-types/reader';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<HomeStackParamList, 'Reader'>;
type ReadMode = 'horizontal' | 'vertical';

export const ReaderScreen: React.FC<Props> = ({ navigation, route }) => {
  const { date, language, startPage = 1 } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();

  const edition = useEditionByDate(date, language);
  const offline = useOffline();
  const { status, progress, local, download, remove } = useEditionDownload(date, language);
  const { isBookmarked, toggle: toggleBookmark } = useBookmarks();
  const pagerRef = useRef<PagerView>(null);
  const listRef = useRef<FlatList>(null);
  const goToPageRef = useRef<(index: number) => void>(() => {});

  const [mode, setMode] = useState<ReadMode>('horizontal');
  const [current, setCurrent] = useState(startPage - 1);
  const [zoomed, setZoomed] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [thumbsVisible, setThumbsVisible] = useState(false);
  const [articlesVisible, setArticlesVisible] = useState(false);
  const [showBoxes, setShowBoxes] = useState(false);

  const chrome = useSharedValue(1);
  useEffect(() => {
    chrome.value = withTiming(chromeVisible ? 1 : 0, { duration: 200 });
  }, [chromeVisible, chrome]);

  // Record a view once the edition is available (fire-and-forget, API §3.6).
  const recorded = useRef(false);
  useEffect(() => {
    if (edition.data && !recorded.current) {
      recorded.current = true;
      epaperApi.recordView(date, language);
      historyManager.add({
        date,
        language,
        name: edition.data.name,
        previewUrl: edition.data.pages?.[0]?.page_image_url,
        openedAt: Date.now(),
      });
    }
  }, [edition.data, date, language]);

  const dateInfo = formatEditionDate(date);

  // Prefer the offline copy when present; otherwise render remote pages.
  const displayPages: ReaderPage[] = useMemo(() => {
    if (local) {
      return local.pages.map(p => ({ page_number: p.page_number, uri: p.localPath }));
    }
    return (edition.data?.pages ?? []).map(p => ({
      page_number: p.page_number,
      uri: p.page_image_url,
      blocks: p.blocks,
    }));
  }, [local, edition.data]);

  const currentBlocks = edition.data?.pages?.[current]?.blocks ?? [];
  // Real articles (have a title/headline) — for the list + count. Hotspots use all blocks.
  const articleBlocks = currentBlocks.filter(b => !!(b.title || b.headline));

  // Width of the coordinate canvas the block x/y/w/h use (rightmost x+w across
  // the whole edition). Hotspots scale by this, not the image's pixel width.
  const canvasWidth = useMemo(() => {
    let max = 0;
    edition.data?.pages?.forEach(p =>
      p.blocks?.forEach(b => {
        if (b.x != null && b.w != null) max = Math.max(max, b.x + b.w);
      }),
    );
    return max > 0 ? max : undefined;
  }, [edition.data]);

  const pageNumber = displayPages[current]?.page_number ?? current + 1;
  const pageBookmarkId = `${date}__${language}__p${pageNumber}`;
  const pageBookmarked = isBookmarked(pageBookmarkId);
  const onBookmarkPage = useCallback(() => {
    toggleBookmark({
      type: 'page',
      id: `${date}__${language}__p${pageNumber}`,
      date,
      language,
      page_number: pageNumber,
      previewUrl: edition.data?.pages?.[current]?.page_image_url,
      savedAt: Date.now(),
    });
  }, [date, language, pageNumber, current, edition.data, toggleBookmark]);

  const toggleChrome = useCallback(() => setChromeVisible(v => !v), []);

  const openArticle = useCallback(
    (articleId: string) => {
      setArticlesVisible(false);
      navigation.navigate('Article', { articleId });
    },
    [navigation],
  );

  // Tap on an article region → open its detail, or jump if it's a "continued" link.
  const onBlockPress = useCallback(
    (block: import('@app-types/epaper').ArticleBlock) => {
      const hasContent = !!(block.headline || block.title || block.body_html || block.body_text);
      if (hasContent && block.article_id != null) {
        openArticle(String(block.article_id));
      } else if (block.goto_page != null) {
        goToPageRef.current(block.goto_page - 1);
      } else if (block.article_id != null) {
        openArticle(String(block.article_id));
      }
    },
    [openArticle],
  );

  const onToggleDownload = useCallback(() => {
    if (status === 'downloaded') {
      Alert.alert('Remove download', 'Delete this edition from your device?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => remove() },
      ]);
    } else if (status === 'idle' || status === 'error') {
      if (edition.data) download(edition.data);
      else Alert.alert('Unavailable', 'Connect to the internet to download this edition.');
    }
  }, [status, edition.data, download, remove]);

  const goToPage = useCallback(
    (index: number) => {
      setCurrent(index);
      setZoomed(false);
      if (mode === 'horizontal') pagerRef.current?.setPage(index);
      else listRef.current?.scrollToIndex({ index, animated: true });
      setThumbsVisible(false);
    },
    [mode],
  );
  goToPageRef.current = goToPage;

  const toggleMode = useCallback(() => {
    setZoomed(false);
    setMode(m => (m === 'horizontal' ? 'vertical' : 'horizontal'));
  }, []);

  const onShare = useCallback(async () => {
    const page = displayPages[current];
    if (!page) return;
    // Share the public URL when we have it (local file:// isn't shareable).
    const remoteUrl = edition.data?.pages?.[current]?.page_image_url ?? '';
    const name = edition.data?.name ?? local?.name ?? 'Vidyarthi Mitra ePaper';
    try {
      await Share.share({
        message: `${name} · ${dateInfo.full} — Page ${page.page_number}${remoteUrl ? `\n${remoteUrl}` : ''}`,
      });
    } catch {
      // user dismissed the share sheet — no-op
    }
  }, [displayPages, current, edition.data, local, dateInfo.full]);

  const topStyle = useAnimatedStyle(() => ({
    opacity: chrome.value,
    transform: [{ translateY: (1 - chrome.value) * -80 }],
  }));
  const bottomStyle = useAnimatedStyle(() => ({
    opacity: chrome.value,
    transform: [{ translateY: (1 - chrome.value) * 80 }],
  }));
  const sideArrowStyle = useAnimatedStyle(() => ({ opacity: chrome.value }));

  const canPrev = current > 0;
  const canNext = current < displayPages.length - 1;

  // The offline copy lets us render even while the network request is pending/failed.
  if (!local && edition.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
        <Text style={styles.loadingText}>Loading edition…</Text>
      </View>
    );
  }

  if (!local && (edition.isError || displayPages.length === 0)) {
    return (
      <View style={styles.center}>
        <ErrorState error={edition.error} onRetry={edition.refetch} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backLink}>
          <Text style={styles.backLinkText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden={!chromeVisible} animated />

      {mode === 'horizontal' ? (
        <PagerView
          ref={pagerRef}
          style={styles.pager}
          initialPage={current}
          scrollEnabled={!zoomed}
          onPageSelected={e => setCurrent(e.nativeEvent.position)}>
          {displayPages.map((page, index) => (
            <View key={page.page_number} style={styles.pageContainer} collapsable={false}>
              <ZoomablePage
                uri={page.uri}
                active={index === current}
                panEnabled={zoomed && index === current}
                onZoomChange={setZoomed}
                onTap={toggleChrome}
                blocks={page.blocks}
                onBlockPress={onBlockPress}
                showBoxes={showBoxes}
                canvasWidth={canvasWidth}
              />
            </View>
          ))}
        </PagerView>
      ) : (
        <VerticalPages
          ref={listRef}
          pages={displayPages}
          current={current}
          zoomed={zoomed}
          onCurrentChange={setCurrent}
          onZoomChange={setZoomed}
          onTap={toggleChrome}
          onBlockPress={onBlockPress}
          showBoxes={showBoxes}
          canvasWidth={canvasWidth}
        />
      )}

      {/* Top chrome */}
      <Animated.View
        pointerEvents={chromeVisible ? 'auto' : 'none'}
        style={[styles.topBar, { paddingTop: insets.top + 8 }, topStyle]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.iconBtn}>
          <Icon name="arrow-left" size={26} color="#FFFFFF" />
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {dateInfo.full}
          </Text>
          <LanguageBadge language={language} />
          {offline && <Icon name="wifi-off" size={16} color="#FFD8A8" />}
        </View>
        <View style={styles.actions}>
          {currentBlocks.length > 0 && (
            <Pressable
              onPress={() => setShowBoxes(v => !v)}
              hitSlop={8}
              style={styles.iconBtn}
              accessibilityLabel="Toggle tappable article boxes">
              <Icon
                name={showBoxes ? 'select-all' : 'select-search'}
                size={22}
                color={showBoxes ? theme.colors.accent : '#FFFFFF'}
              />
            </Pressable>
          )}
          <Pressable
            onPress={onBookmarkPage}
            hitSlop={8}
            style={styles.iconBtn}
            accessibilityLabel="Bookmark page">
            <Icon
              name={pageBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={23}
              color={pageBookmarked ? theme.colors.accent : '#FFFFFF'}
            />
          </Pressable>
          <Pressable
            onPress={onToggleDownload}
            hitSlop={8}
            style={styles.iconBtn}
            accessibilityLabel={status === 'downloaded' ? 'Remove download' : 'Download edition'}>
            {status === 'downloading' ? (
              <View style={styles.dlProgress}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.dlText}>{Math.round(progress * 100)}%</Text>
              </View>
            ) : (
              <Icon
                name={status === 'downloaded' ? 'check-circle' : 'download-outline'}
                size={23}
                color={status === 'downloaded' ? theme.colors.accent : '#FFFFFF'}
              />
            )}
          </Pressable>
          <Pressable onPress={toggleMode} hitSlop={8} style={styles.iconBtn} accessibilityLabel="Toggle scroll direction">
            <Icon
              name={mode === 'horizontal' ? 'swap-vertical' : 'swap-horizontal'}
              size={24}
              color="#FFFFFF"
            />
          </Pressable>
          <Pressable onPress={onShare} hitSlop={8} style={styles.iconBtn} accessibilityLabel="Share page">
            <Icon name="share-variant" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
      </Animated.View>

      {/* Bottom chrome — page counter + articles */}
      <Animated.View
        pointerEvents={chromeVisible ? 'auto' : 'none'}
        style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }, bottomStyle]}>
        <View style={styles.bottomRow}>
          <Pressable
            onPress={() => setThumbsVisible(true)}
            style={styles.counter}
            accessibilityLabel="Open page thumbnails">
            <Icon name="view-grid-outline" size={16} color="#FFFFFF" />
            <Text style={styles.counterText}>
              {current + 1} / {displayPages.length}
            </Text>
          </Pressable>

          {articleBlocks.length > 0 && (
            <Pressable
              onPress={() => setArticlesVisible(true)}
              style={[styles.counter, styles.articlesBtn, { backgroundColor: theme.colors.accent }]}
              accessibilityLabel="Read articles on this page">
              <Icon name="text-box-multiple-outline" size={16} color={theme.colors.onAccent} />
              <Text style={[styles.counterText, { color: theme.colors.onAccent }]}>
                Read {articleBlocks.length} articles
              </Text>
            </Pressable>
          )}
        </View>
      </Animated.View>

      {/* Left / Right page navigation arrows */}
      <Animated.View
        pointerEvents={chromeVisible ? 'box-none' : 'none'}
        style={[styles.sideArrows, sideArrowStyle]}>
        {canPrev && (
          <Pressable
            onPress={() => goToPage(current - 1)}
            style={[styles.arrowBtn, styles.arrowLeft]}
            accessibilityLabel="Previous page">
            <Icon name="chevron-left" size={30} color="#FFFFFF" />
          </Pressable>
        )}
        {canNext && (
          <Pressable
            onPress={() => goToPage(current + 1)}
            style={[styles.arrowBtn, styles.arrowRight]}
            accessibilityLabel="Next page">
            <Icon name="chevron-right" size={30} color="#FFFFFF" />
          </Pressable>
        )}
      </Animated.View>

      <ThumbnailStrip
        visible={thumbsVisible}
        pages={displayPages}
        current={current}
        onSelect={goToPage}
        onClose={() => setThumbsVisible(false)}
      />

      <ArticlesSheet
        visible={articlesVisible}
        blocks={articleBlocks}
        onSelect={openArticle}
        onClose={() => setArticlesVisible(false)}
      />
    </View>
  );
};
