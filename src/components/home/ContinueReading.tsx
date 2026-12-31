import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { RemoteImage } from '@components/common/RemoteImage';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { LanguageBadge } from '@components/home/LanguageBadge';
import { formatEditionDate } from '@utils/date';
import type { HistoryItem } from '@app-types/history';
import type { LanguageName } from '@app-types/epaper';

interface Props {
  items: HistoryItem[];
  onOpen: (date: string, language: LanguageName) => void;
}

/**
 * Horizontal "Continue Reading" rail built from the reading-history store —
 * surfaces recently opened editions so the reader can jump straight back in.
 * Renders nothing when there is no history.
 */
export const ContinueReading: React.FC<Props> = ({ items, onOpen }) => {
  const { theme } = useTheme();
  if (items.length === 0) return null;

  return (
    <FlatList
      horizontal
      data={items.slice(0, 10)}
      keyExtractor={i => `${i.date}-${i.language}`}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.rail}
      renderItem={({ item }) => {
        const date = formatEditionDate(item.date);
        return (
          <AnimatedPressable
            onPress={() => onOpen(item.date, item.language)}
            android_ripple={{ color: theme.colors.surfaceVariant }}
            accessibilityRole="button"
            accessibilityLabel={`${item.name || 'Edition'}, ${date.full}, ${item.language}`}
            style={[styles.card, { borderBottomColor: theme.colors.divider }]}>
            <RemoteImage uri={item.previewUrl} style={styles.cover} />
            <View style={styles.body}>
              <Text style={[styles.name, { color: theme.colors.textPrimary }]} numberOfLines={2}>
                {item.name || 'Edition'}
              </Text>
              <Text style={[styles.date, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                {date.short}
              </Text>
              <View style={styles.badgeRow}>
                <LanguageBadge language={item.language} />
              </View>
            </View>
          </AnimatedPressable>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  rail: { gap: 12, paddingVertical: 2 },
  card: {
    width: 250,
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    paddingBottom: 10,
    gap: 12,
    alignItems: 'center',
  },
  cover: { width: 56, height: 74 },
  body: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  date: { fontSize: 12 },
  badgeRow: { flexDirection: 'row', marginTop: 2 },
});
