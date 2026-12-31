import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { LANGUAGES } from '@constants/config';
import type { LanguageName } from '@app-types/epaper';

interface Props {
  onSelect: (language: LanguageName) => void;
}

/**
 * Quick language picker — each option OPENS that language's edition (it is an
 * action, not the app-language toggle), so there is no "selected" state here.
 */
export const LanguageGrid: React.FC<Props> = ({ onSelect }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.row}>
      {LANGUAGES.map(lang => (
        <AnimatedPressable
          key={lang.code}
          onPress={() => onSelect(lang.code as LanguageName)}
          android_ripple={{ color: theme.colors.surfaceVariant }}
          style={[styles.card, { borderBottomColor: theme.colors.border }]}
          accessibilityRole="button"
          accessibilityLabel={`${lang.label}, ${lang.english}`}>
          <Text style={[styles.native, { color: theme.colors.textPrimary }]}>{lang.label}</Text>
          <Text style={[styles.english, { color: theme.colors.textSecondary }]}>{lang.english}</Text>
        </AnimatedPressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14 },
  card: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    gap: 4,
  },
  native: { fontSize: 17, fontWeight: '700' },
  english: { fontSize: 11, letterSpacing: 0.5 },
});

