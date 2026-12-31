import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { Icon } from '@components/common/Icon';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import { useT } from '@/i18n/useT';
import type { EditionDetail } from '@app-types/epaper';

const COVER_HEIGHT = 340;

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
  const [boxW, setBoxW] = useState(0);
  const paperColor = theme.dark ? '#171D26' : '#FFFCF6';
  const paperBorder = theme.dark ? theme.colors.border : '#DED7CA';

  return (
    <AnimatedPressable
      onPress={onRead}
      scaleTo={0.985}
      android_ripple={{ color: theme.colors.surfaceVariant }}
      accessibilityRole="button"
      accessibilityLabel={`${t('home.today')}, ${date.full}, ${edition.language}, ${t('home.readNow')}`}
      style={[styles.card, { backgroundColor: paperColor, borderColor: paperBorder }]}>
      <View
        style={[styles.coverWrap, theme.dark && styles.darkCoverWrap]}
        onLayout={e => setBoxW(e.nativeEvent.layout.width)}>
        {boxW > 0 && (
          <RemoteImage
            uri={cover}
            resizeMode="contain"
            style={{ width: boxW, height: COVER_HEIGHT }}
            radius={0}
          />
        )}
      </View>

      <View style={[styles.body, { backgroundColor: paperColor }]}>
        <View style={styles.metaRow}>
          <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>
            {date.relative.toUpperCase()}
          </Text>
          <LanguageBadge language={edition.language} />
        </View>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
          {date.weekday}
        </Text>
        <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
          {date.full} · {edition.pages?.length ?? 0} {t('home.pages')}
        </Text>

        <View style={[styles.cta, { borderTopColor: theme.colors.divider }]}>
          <Text style={[styles.ctaText, { color: theme.colors.primary }]}>
            {t('home.readNow')}
          </Text>
          <Icon name="arrow-right" size={19} color={theme.colors.primary} />
        </View>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 2,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  coverWrap: {
    height: COVER_HEIGHT,
    overflow: 'hidden',
    backgroundColor: '#F1ECE2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkCoverWrap: { backgroundColor: '#1F2833' },
  body: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 23, lineHeight: 30, fontWeight: '700', flexShrink: 1 },
  sub: { fontSize: 13, lineHeight: 20 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: 8,
    minHeight: 48,
  },
  ctaText: { fontSize: 15, fontWeight: '700' },
});
