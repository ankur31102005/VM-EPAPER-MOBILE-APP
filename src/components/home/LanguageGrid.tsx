import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { LANGUAGES } from '@constants/config';
import type { LanguageName } from '@app-types/epaper';

interface Props {
  onSelect: (language: LanguageName) => void;
}

const ACCENTS: Record<string, string> = {
  Hindi: '#F5821F',
  Marathi: '#1F3A5C',
  English: '#2E9E5B',
};

/** Quick language picker — Hindi / Marathi / English cards. */
export const LanguageGrid: React.FC<Props> = ({ onSelect }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.row}>
      {LANGUAGES.map(lang => (
        <Pressable
          key={lang.code}
          onPress={() => onSelect(lang.code as LanguageName)}
          android_ripple={{ color: theme.colors.surfaceVariant }}
          style={[
            styles.card,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}>
          <View style={[styles.dot, { backgroundColor: ACCENTS[lang.code] }]} />
          <Text style={[styles.native, { color: theme.colors.textPrimary }]}>
            {lang.label}
          </Text>
          <Text style={[styles.english, { color: theme.colors.textSecondary }]}>
            {lang.english}
          </Text>
        </Pressable>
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
});
