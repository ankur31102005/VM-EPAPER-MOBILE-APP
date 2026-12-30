import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useTheme } from '@context/ThemeContext';
import { useArticle } from '@hooks/useArticle';
import { useTranslate, useSummarize } from '@hooks/useArticleAi';
import { useTtsPlayer } from '@hooks/useTtsPlayer';
import { useBookmarks } from '@hooks/useBookmarks';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { ErrorState } from '@components/common/states/ErrorState';
import { Skeleton } from '@components/common/states/Skeleton';
import { SummarySheet } from '@components/article/SummarySheet';
import { TranslateSheet } from '@components/article/TranslateSheet';
import { ListenSheet } from '@components/article/ListenSheet';
import { PlaybackBar } from '@components/article/PlaybackBar';
import { voiceFor, isCloudLang, BCP47, LANG_LABEL, type TtsLang } from '@services/audio/ttsService';
import { prefs } from '@services/storage/storage';
import { formatEditionDate } from '@utils/date';
import { useT } from '@/i18n/useT';
import type { HomeStackParamList } from '@navigation/types';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<HomeStackParamList, 'Article'>;

export const ArticleScreen: React.FC<Props> = ({ navigation, route }) => {
  const { articleId } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();
  const t = useT();

  const article = useArticle(articleId);
  const translate = useTranslate();
  const summarize = useSummarize();
  const player = useTtsPlayer();
  const { isBookmarked, toggle } = useBookmarks();

  const [showTranslation, setShowTranslation] = useState(false);
  const [translated, setTranslated] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'none' | 'summary' | 'translate' | 'listen'>('none');
  const closeSheet = () => setSheet('none');

  const data = article.data;
  const bodyText =
    showTranslation && translated ? translated : data?.content ?? '';

  const onTranslate = useCallback(
    (targetLang: string) => {
      if (!data) return;
      closeSheet();
      translate.mutate(
        { text: data.content, targetLang },
        {
          onSuccess: result => {
            setTranslated(result);
            setShowTranslation(true);
          },
        },
      );
    },
    [data, translate],
  );

  const onSummarize = useCallback(() => {
    if (!data) return;
    setSheet('summary');
    if (!summarize.data && !summarize.isPending) summarize.mutate(data.content);
  }, [data, summarize]);

  const isActive = !!data && player.activeId === data.article_id;

  // Listen button: toggle play/pause if this article is active, else pick a
  // language to listen in.
  const onListen = useCallback(() => {
    if (!data) return;
    if (isActive) {
      if (player.status === 'playing') player.pause();
      else player.resume();
    } else {
      setSheet('listen');
    }
  }, [data, isActive, player]);

  // Translate the article to the chosen language, then read it aloud with the
  // backend's cloud neural voice for that language.
  const onListenInLanguage = useCallback(
    async (langCode: string) => {
      if (!data) return;
      closeSheet();
      let text = data.content;
      try {
        text = await translate.mutateAsync({ text: data.content, targetLang: langCode });
        setTranslated(text);
        setShowTranslation(true);
      } catch {
        text = data.content; // fall back to original on translate failure
      }
      const title = data.headline || data.title;
      if (isCloudLang(langCode)) {
        // Premium backend neural voice (en/hi/mr).
        player.play({
          engine: 'cloud',
          id: data.article_id,
          text,
          voice: voiceFor(langCode as TtsLang, prefs.getTtsGender()),
          title,
        });
      } else {
        // Device voice fallback for the other translate languages.
        player.play({
          engine: 'device',
          id: data.article_id,
          text,
          locale: BCP47[langCode] ?? 'en-IN',
          label: LANG_LABEL[langCode] ?? langCode,
          title,
        });
      }
    },
    [data, translate, player],
  );

  const onShare = useCallback(async () => {
    if (!data) return;
    try {
      await Share.share({
        message: `${data.title}\n\n${data.content.slice(0, 240)}…\n\n— Vidyarthi Mitra ePaper`,
      });
    } catch {
      /* dismissed */
    }
  }, [data]);

  const bookmarked = data ? isBookmarked(data.article_id) : false;
  const onBookmark = useCallback(() => {
    if (!data) return;
    toggle({
      type: 'article',
      id: data.article_id,
      title: data.headline || data.title,
      category: data.category,
      date: data.publish_date,
      page_number: data.page_number,
      savedAt: Date.now(),
    });
  }, [data, toggle]);

  // Header (shared across states)
  const Header = (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.iconBtn}>
        <Icon name="arrow-left" size={26} color={theme.colors.onSurface} />
      </Pressable>
      <Text style={styles.headerTitle}>{t('article.title')}</Text>
      <View style={styles.headerActions}>
        {!!data && (
          <Pressable onPress={onBookmark} hitSlop={10} style={styles.iconBtn} accessibilityLabel="Bookmark article">
            <Icon
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={23}
              color={bookmarked ? theme.colors.accent : theme.colors.onSurface}
            />
          </Pressable>
        )}
        <Pressable onPress={onShare} hitSlop={10} style={styles.iconBtn} accessibilityLabel="Share article">
          <Icon name="share-variant" size={22} color={theme.colors.onSurface} />
        </Pressable>
      </View>
    </View>
  );

  if (article.isLoading) {
    return (
      <View style={styles.container}>
        {Header}
        <View style={styles.loadingBody}>
          <Skeleton height={200} radius={12} />
          <Skeleton width="80%" height={24} />
          <Skeleton width="50%" height={16} />
          <Skeleton height={14} />
          <Skeleton height={14} />
          <Skeleton width="90%" height={14} />
        </View>
      </View>
    );
  }

  if (article.isError || !data) {
    return (
      <View style={styles.container}>
        {Header}
        <ErrorState error={article.error} onRetry={article.refetch} />
      </View>
    );
  }

  const listenIcon = !isActive
    ? 'volume-high'
    : player.status === 'playing'
      ? 'pause'
      : 'play';
  const listenLabel = !isActive
    ? t('article.listen')
    : player.status === 'playing'
      ? t('article.pause')
      : t('article.resume');

  return (
    <View style={styles.container}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      {Header}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {!!data.image_url && (
          <RemoteImage uri={data.image_url} style={styles.hero} radius={12} />
        )}

        <View style={styles.metaRow}>
          <View style={[styles.categoryChip, { backgroundColor: theme.colors.accentContainer }]}>
            <Text style={[styles.categoryText, { color: theme.colors.onAccentContainer }]}>
              {data.category || 'News'}
            </Text>
          </View>
          <Text style={styles.metaText}>
            {formatEditionDate(data.publish_date).full} · Page {data.page_number}
          </Text>
        </View>

        <Text style={styles.title}>{data.headline || data.title}</Text>
        {!!data.author && <Text style={styles.author}>By {data.author}</Text>}

        {/* Tools */}
        <View style={styles.toolbar}>
          <Pressable
            onPress={onListen}
            style={[styles.tool, { backgroundColor: theme.colors.primary }]}
            accessibilityLabel="Listen to article">
            {isActive && player.status === 'loading' ? (
              <ActivityIndicator size="small" color={theme.colors.onPrimary} />
            ) : (
              <Icon name={listenIcon} size={18} color={theme.colors.onPrimary} />
            )}
            <Text style={[styles.toolText, { color: theme.colors.onPrimary }]}>
              {listenLabel}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSheet('translate')}
            style={[styles.tool, styles.toolOutline, { borderColor: theme.colors.border }]}
            accessibilityLabel="Translate article">
            <Icon name="translate" size={18} color={theme.colors.primary} />
            <Text style={[styles.toolText, { color: theme.colors.textPrimary }]}>{t('article.translate')}</Text>
          </Pressable>

          <Pressable
            onPress={onSummarize}
            style={[styles.tool, styles.toolOutline, { borderColor: theme.colors.border }]}
            accessibilityLabel="Summarize article">
            <Icon name="text-short" size={18} color={theme.colors.primary} />
            <Text style={[styles.toolText, { color: theme.colors.textPrimary }]}>{t('article.summary')}</Text>
          </Pressable>
        </View>

        {/* Audio player — shows while listening to this article. */}
        {isActive && (
          <PlaybackBar
            status={player.status}
            seekable={player.seekable}
            position={player.position}
            duration={player.duration}
            rate={player.rate}
            error={player.error}
            onToggle={onListen}
            onSeekTo={player.seekTo}
            onSeekBy={player.seekBy}
            onCycleRate={player.cycleRate}
            onStop={player.stop}
            onRetry={player.retry}
          />
        )}

        {/* Secondary controls */}
        {translated && (
          <View style={styles.secondaryRow}>
            <Pressable onPress={() => setShowTranslation(v => !v)} style={styles.linkBtn}>
              <Icon name="swap-horizontal" size={16} color={theme.colors.accent} />
              <Text style={[styles.linkText, { color: theme.colors.accent }]}>
                {showTranslation ? t('article.showOriginal') : t('article.showTranslation')}
              </Text>
            </Pressable>
          </View>
        )}

        {translate.isPending && (
          <Text style={styles.status}>{t('article.translating')}</Text>
        )}

        <Text style={styles.body}>{bodyText}</Text>
      </ScrollView>

      <SummarySheet
        visible={sheet === 'summary'}
        loading={summarize.isPending}
        points={summarize.data ?? null}
        error={summarize.isError}
        onRetry={() => data && summarize.mutate(data.content)}
        onClose={closeSheet}
      />
      <TranslateSheet
        visible={sheet === 'translate'}
        onSelect={onTranslate}
        onClose={closeSheet}
      />
      <ListenSheet
        visible={sheet === 'listen'}
        onSelect={onListenInLanguage}
        onClose={closeSheet}
      />
    </View>
  );
};
