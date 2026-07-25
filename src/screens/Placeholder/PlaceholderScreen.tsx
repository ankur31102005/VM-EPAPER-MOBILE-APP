import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BrandLogo } from '@components/common/BrandLogo';

/**
 * Temporary screen for modules not yet built (LanguageSelection, Home, etc.).
 * Replaced module-by-module in later steps.
 */
export const PlaceholderScreen: React.FC<{ title?: string }> = ({
  title = 'Coming soon',
}) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.c, { backgroundColor: theme.colors.background }]}>
      <BrandLogo width={150} />
      <Text style={[styles.t, { color: theme.colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.s, { color: theme.colors.textSecondary }]}>
        This screen arrives in an upcoming module.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  c: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  t: { fontSize: 20, fontWeight: '700', marginTop: 12 },
  s: { fontSize: 14 },
});
