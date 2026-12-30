import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import type { EditionSummary } from '@app-types/epaper';

interface Props {
  edition: EditionSummary;
  onPress: () => void;
  width?: number;
}

/** Compact edition tile for the horizontal "Recent" rail. */
export const EditionCard: React.FC<Props> = ({ edition, onPress, width = 140 }) => {
  const { theme } = useTheme();
  const date = formatEditionDate(edition.date);

  return (
    <AnimatedPressable
      onPress={onPress}
      android_ripple={{ color: theme.colors.surfaceVariant }}
      style={[styles.card, { width, backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <RemoteImage uri={edition.preview_image_url} style={[styles.cover, { width: width - 2 }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={[styles.date, { color: theme.colors.textPrimary }]} numberOfLines={1}>
            {date.short}
          </Text>
          <LanguageBadge language={edition.language} />
        </View>
        <Text style={[styles.pages, { color: theme.colors.textSecondary }]}>
          {edition.total_pages} pages
        </Text>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#0B1A2C',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cover: { height: 180 },
  body: { padding: 10, gap: 5 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  pages: { fontSize: 11 },
});
