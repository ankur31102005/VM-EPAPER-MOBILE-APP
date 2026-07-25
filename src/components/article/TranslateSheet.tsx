import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';

interface Props {
  visible: boolean;
  onSelect: (targetLang: string) => void;
  onClose: () => void;
}

/** Target languages supported by /translate (API §3.8). */
const TARGETS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'ur', label: 'اردو' },
];

export const TranslateSheet: React.FC<Props> = ({ visible, onSelect, onClose }) => {
  const { theme } = useTheme();

  return (
    <BottomSheet visible={visible} title="Translate to" onClose={onClose}>
      <View style={styles.grid}>
        {TARGETS.map(t => (
          <Pressable
            key={t.code}
            onPress={() => onSelect(t.code)}
            android_ripple={{ color: theme.colors.surfaceVariant }}
            style={[styles.chip, { borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceVariant }]}>
            <Text style={[styles.chipText, { color: theme.colors.textPrimary }]}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 15, fontWeight: '600' },
});
