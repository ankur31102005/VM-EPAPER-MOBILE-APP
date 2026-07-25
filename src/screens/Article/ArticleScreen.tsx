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
import { useTts } from '@hooks/useTts';
import { useBookmarks } from '@hooks/useBookmarks';
import { prefs } from '@services/storage/storage';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { ErrorState } from '@components/common/states/ErrorState';
import { Skeleton } from '@components/common/states/Skeleton';
import { SummarySheet } from '@components/article/SummarySheet';
import { TranslateSheet } from '@components/article/TranslateSheet';
import { VoicePickerSheet } from '@components/article/VoicePickerSheet';
import { formatEditionDate } from '@utils/date';
import type { HomeStackParamList } from '@navigation/types';
import type { TtsVoice } from '@app-types/epaper';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<HomeStackParamList, 'Article'>;

export const ArticleScreen: React.FC<Props> = ({ navigation, route }) => {
  const { articleId } = route.params;
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const insets = useSafeAreaInsets();

  const article = useArticle(articleId);
  const translate = useTranslate();
  const summarize = useSummarize();
  const tts = useTts();
  const { isBookmarked, toggle } = useBookmarks();

  const [showTranslation, setShowTranslation] = useState(false);
  const [translated, setTranslated] = useState<string | null>(null);
  const [voice, setVoice] = useState<TtsVoice | null>(() => {
    const d = prefs.getTtsVoice();
    return d ? ({ id: d.id, name: d.name } as TtsVoice) : null;
  });
  const [sheet, setSheet] = useState<'none' | 'summary' | 'translate' | 'voice'>('none');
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

  const onListen = useCallback(() => {
    if (!data) return;
    if (tts.status === 'playing') tts.pause();
    else if (tts.status === 'paused') tts.resume();
    else tts.play(bodyText, voice?.id, data.title);
  }, [data, tts, bodyText, voice]);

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
      <Text style={styles.headerTitle}>Article</Text>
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

  const listenIcon =
    tts.status === 'loading'
      ? undefined
      : tts.status === 'playing'
        ? 'pause'
        : 'volume-high';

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
            {tts.status === 'loading' ? (
              <ActivityIndicator size="small" color={theme.colors.onPrimary} />
            ) : (
              <Icon name={listenIcon!} size={18} color={theme.colors.onPrimary} />
            )}
            <Text style={[styles.toolText, { color: theme.colors.onPrimary }]}>
              {tts.status === 'playing' ? 'Pause' : tts.status === 'paused' ? 'Resume' : 'Listen'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSheet('translate')}
            style={[styles.tool, styles.toolOutline, { borderColor: theme.colors.border }]}
            accessibilityLabel="Translate article">
            <Icon name="translate" size={18} color={theme.colors.primary} />
            <Text style={[styles.toolText, { color: theme.colors.textPrimary }]}>Translate</Text>
          </Pressable>

          <Pressable
            onPress={onSummarize}
            style={[styles.tool, styles.toolOutline, { borderColor: theme.colors.border }]}
            accessibilityLabel="Summarize article">
            <Icon name="text-short" size={18} color={theme.colors.primary} />
            <Text style={[styles.toolText, { color: theme.colors.textPrimary }]}>Summary</Text>
          </Pressable>
        </View>

        {/* Secondary controls */}
        <View style={styles.secondaryRow}>
          {tts.status !== 'idle' && tts.status !== 'loading' && (
            <Pressable onPress={tts.stop} style={styles.linkBtn}>
              <Icon name="stop" size={16} color={theme.colors.error} />
              <Text style={[styles.linkText, { color: theme.colors.error }]}>Stop</Text>
            </Pressable>
          )}
          <Pressable onPress={() => setSheet('voice')} style={styles.linkBtn}>
            <Icon name="account-voice" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.linkText, { color: theme.colors.textSecondary }]}>
              {voice ? voice.name : 'Voice: Auto'}
            </Text>
          </Pressable>
          {translated && (
            <Pressable onPress={() => setShowTranslation(v => !v)} style={styles.linkBtn}>
              <Icon name="swap-horizontal" size={16} color={theme.colors.accent} />
              <Text style={[styles.linkText, { color: theme.colors.accent }]}>
                {showTranslation ? 'Show original' : 'Show translation'}
              </Text>
            </Pressable>
          )}
        </View>

        {translate.isPending && (
          <Text style={styles.status}>Translating…</Text>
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
      <VoicePickerSheet
        visible={sheet === 'voice'}
        selectedId={voice?.id ?? null}
        onSelect={v => {
          setVoice(v);
          closeSheet();
        }}
        onClose={closeSheet}
      />
    </View>
  );
};
