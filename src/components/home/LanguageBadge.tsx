import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import type { LanguageName } from '@app-types/epaper';

const LABELS: Record<LanguageName, string> = {
  Hindi: 'हिंदी',
  Marathi: 'मराठी',
  English: 'EN',
};

/** Small pill showing the edition language in its native script. */
export const LanguageBadge: React.FC<{ language: LanguageName }> = ({ language }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: theme.colors.accentContainer }]}>
      <Text style={[styles.text, { color: theme.colors.onAccentContainer }]}>
        {LABELS[language] ?? language}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  text: { fontSize: 11, fontWeight: '700' },
});
