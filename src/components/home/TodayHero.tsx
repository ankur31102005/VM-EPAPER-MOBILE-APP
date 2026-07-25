import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import type { EditionDetail } from '@app-types/epaper';

interface Props {
  edition: EditionDetail;
  onRead: () => void;
}

/** "Today's ePaper" hero — front page preview + date + primary CTA. */
export const TodayHero: React.FC<Props> = ({ edition, onRead }) => {
  const { theme } = useTheme();
  const date = formatEditionDate(edition.date);
  const cover = edition.pages?.[0]?.page_image_url;

  return (
    <Pressable
      onPress={onRead}
      android_ripple={{ color: theme.colors.surfaceVariant }}
      style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.coverWrap}>
        <RemoteImage uri={cover} style={styles.cover} radius={0} />
        <View style={[styles.badge, { backgroundColor: theme.colors.accent }]}>
          <Text style={[styles.badgeText, { color: theme.colors.onAccent }]}>
            {date.relative.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            Today's ePaper
          </Text>
          <LanguageBadge language={edition.language} />
        </View>
        <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
          {date.weekday}, {date.full} · {edition.pages?.length ?? 0} pages
        </Text>

        <View style={[styles.cta, { backgroundColor: theme.colors.primary }]}>
          <Icon name="book-open-page-variant" size={18} color={theme.colors.onPrimary} />
          <Text style={[styles.ctaText, { color: theme.colors.onPrimary }]}>
            Read Now
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  // Fixed-height window that clips a tall page image from the TOP (shows the
  // masthead / lead headline instead of the vertical centre).
  coverWrap: { height: 200, overflow: 'hidden' },
  cover: { width: '100%', aspectRatio: 0.72 },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  body: { padding: 16, gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '700', flexShrink: 1 },
  sub: { fontSize: 13 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  ctaText: { fontSize: 15, fontWeight: '700' },
});
