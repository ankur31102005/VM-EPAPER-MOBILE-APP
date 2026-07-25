import React from 'react';
import { View, ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';

export interface ChipOption {
  key: string;
  label: string;
}

interface Props {
  options: ChipOption[];
  selectedKey: string;
  onSelect: (key: string) => void;
  /** Spread chips evenly to fill the row (for a small, fixed set of filters). */
  fill?: boolean;
}

/** Single-select filter chips. Horizontal-scroll by default, or evenly-filled. */
export const ChipBar: React.FC<Props> = ({ options, selectedKey, onSelect, fill }) => {
  const { theme } = useTheme();

  const renderChip = (opt: ChipOption, extra?: object) => {
    const active = opt.key === selectedKey;
    return (
      <Pressable
        key={opt.key}
        onPress={() => onSelect(opt.key)}
        android_ripple={{ color: theme.colors.surfaceVariant }}
        style={[
          styles.chip,
          extra,
          {
            backgroundColor: active ? theme.colors.primary : theme.colors.surface,
            borderColor: active ? theme.colors.primary : theme.colors.border,
          },
        ]}>
        <Text
          style={[
            styles.text,
            { color: active ? theme.colors.onPrimary : theme.colors.textSecondary },
          ]}>
          {opt.label}
        </Text>
      </Pressable>
    );
  };

  if (fill) {
    return (
      <View style={styles.fillRow}>
        {options.map(opt => renderChip(opt, styles.fillChip))}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollRow}>
      {options.map(opt => renderChip(opt))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollRow: { gap: 8, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center' },
  fillRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  fillChip: { flex: 1 },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 14, fontWeight: '600' },
});
