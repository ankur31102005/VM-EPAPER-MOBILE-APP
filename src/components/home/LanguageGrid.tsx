import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import { LANGUAGES } from '@constants/config';
import type { LanguageName } from '@app-types/epaper';

interface Props {
  onSelect: (language: LanguageName) => void;
}

const ACCENTS: Record<string, string> = {
  Hindi: '#1E2D50',
  Marathi: '#3A4F7A',
  English: '#8C96AA',
};

/**
 * Quick language picker — each card OPENS that language's edition (it is an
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
          style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={[styles.dot, { backgroundColor: ACCENTS[lang.code] }]} />
          <Text style={[styles.native, { color: theme.colors.textPrimary }]}>{lang.label}</Text>
          <Text style={[styles.english, { color: theme.colors.textSecondary }]}>{lang.english}</Text>
          <View style={styles.arrow}>
            <Icon name="chevron-right" size={15} color={theme.colors.textTertiary} />
          </View>
        </AnimatedPressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  card: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginBottom: 2 },
  native: { fontSize: 17, fontWeight: '700' },
  english: { fontSize: 12 },
  arrow: { position: 'absolute', top: 8, right: 8 },
});

