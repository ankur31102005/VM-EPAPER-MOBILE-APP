import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';
import { Icon } from '@components/common/Icon';
import { EmptyState } from '@components/common/states/EmptyState';
import type { ArticleBlock } from '@app-types/epaper';

interface Props {
  visible: boolean;
  blocks: ArticleBlock[];
  onSelect: (articleId: string) => void;
  onClose: () => void;
}

/** Lists the articles on the current page → tap to open the Article screen. */
export const ArticlesSheet: React.FC<Props> = ({ visible, blocks, onSelect, onClose }) => {
  const { theme } = useTheme();

  return (
    <BottomSheet visible={visible} title="Articles on this page" onClose={onClose}>
      {blocks.length === 0 ? (
        <EmptyState icon="text-box-remove-outline" title="No articles tagged on this page" />
      ) : (
        <ScrollView style={styles.list}>
          {blocks.map(block => (
            <Pressable
              key={String(block.article_id)}
              onPress={() => onSelect(String(block.article_id))}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[styles.row, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.text}>
                <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
                  {block.headline || block.title}
                </Text>
                {!!block.category && (
                  <Text style={[styles.category, { color: theme.colors.accent }]}>
                    {block.category}
                  </Text>
                )}
              </View>
              <Icon name="chevron-right" size={22} color={theme.colors.textTertiary} />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  list: { maxHeight: 420 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '600', lineHeight: 21 },
  category: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
});
