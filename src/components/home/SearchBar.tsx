import React from 'react';
import { Text, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { useT } from '@/i18n/useT';

interface Props {
  onPress: () => void;
}

/**
 * A tappable pill that looks like a search field and opens the Search screen.
 * Rendered pinned under the app bar so it stays visible while the home content
 * scrolls (Google News / Apple Books style).
 */
export const SearchBar: React.FC<Props> = ({ onPress }) => {
  const { theme } = useTheme();
  const t = useT();

  return (
    <View style={[styles.wrap, { backgroundColor: theme.colors.background }]}>
      <Pressable
        onPress={onPress}
        android_ripple={{ color: theme.colors.surfaceVariant }}
        style={[styles.bar, { backgroundColor: theme.colors.surfaceVariant }]}
        accessibilityRole="search"
        accessibilityLabel={t('home.searchHint')}>
        <Icon name="magnify" size={20} color={theme.colors.textSecondary} />
        <Text style={[styles.hint, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {t('home.searchHint')}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 16,
    borderRadius: 23,
  },
  hint: { fontSize: 15, flexShrink: 1 },
});
