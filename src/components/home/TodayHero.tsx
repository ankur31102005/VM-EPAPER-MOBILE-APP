import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import { useT } from '@/i18n/useT';
import type { EditionDetail } from '@app-types/epaper';

const COVER_HEIGHT = 330;

interface Props {
  edition: EditionDetail;
  onRead: () => void;
}

/** "Today's ePaper" hero — front page preview + date + primary CTA. */
export const TodayHero: React.FC<Props> = ({ edition, onRead }) => {
  const { theme } = useTheme();
  const t = useT();
  const date = formatEditionDate(edition.date);
  const cover = edition.pages?.[0]?.page_image_url;

  // Resolve the page's natural ratio so we can render it full-width and clip the
  // TOP (masthead) — instead of a centre-crop that hides the top.
  const [ratio, setRatio] = useState(0.62); // width / height (newspaper-ish default)
  useEffect(() => {
    let alive = true;
    if (cover) Image.getSize(cover, (w, h) => alive && h > 0 && setRatio(w / h), () => {});
    return () => {
      alive = false;
    };
  }, [cover]);

  // Measure the real rendered width so we can give FastImage EXPLICIT numeric
  // dimensions — FastImage does not reliably size via `aspectRatio`/`%`. The
  // image is rendered at its full natural height (boxW / ratio, taller than the
  // window) as a normal-flow child, so the overflow:hidden window clips it from
  // the BOTTOM and the masthead (TOP) stays visible.
  const [boxW, setBoxW] = useState(0);
  const imgH = boxW > 0 ? boxW / ratio : 0;

  return (
    <AnimatedPressable
      onPress={onRead}
      scaleTo={0.985}
      android_ripple={{ color: theme.colors.surfaceVariant }}
      style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View
        style={styles.coverWrap}
        onLayout={e => setBoxW(e.nativeEvent.layout.width)}>
        {boxW > 0 && (
          <RemoteImage
            uri={cover}
            resizeMode="cover"
            style={{ width: boxW, height: imgH }}
            radius={0}
          />
        )}
        <View style={[styles.badge, { backgroundColor: theme.colors.accent }]}>
          <Text style={[styles.badgeText, { color: theme.colors.onAccent }]}>
            {date.relative.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {t('home.today')}
          </Text>
          <LanguageBadge language={edition.language} />
        </View>
        <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
          {date.weekday}, {date.full} · {edition.pages?.length ?? 0} {t('home.pages')}
        </Text>

        <View style={[styles.cta, { backgroundColor: theme.colors.primary }]}>
          <Icon name="book-open-page-variant" size={18} color={theme.colors.onPrimary} />
          <Text style={[styles.ctaText, { color: theme.colors.onPrimary }]}>
            {t('home.readNow')}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#0B1A2C',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  // Fixed-height window; the image inside is rendered at full natural height so
  // this clips it from the TOP (masthead), not the vertical centre.
  coverWrap: { height: COVER_HEIGHT, overflow: 'hidden' },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  body: { padding: 18, gap: 7 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 20, fontWeight: '800', flexShrink: 1, letterSpacing: 0.2 },
  sub: { fontSize: 13.5 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 10,
  },
  ctaText: { fontSize: 15.5, fontWeight: '800', letterSpacing: 0.3 },
});
