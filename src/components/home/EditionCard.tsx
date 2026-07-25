import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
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
    <Pressable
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
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  cover: { height: 180 },
  body: { padding: 8, gap: 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  pages: { fontSize: 11 },
});
