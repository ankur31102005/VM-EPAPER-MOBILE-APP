import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';
import { Icon } from '@components/common/Icon';
import { useT } from '@/i18n/useT';
import { LISTEN_LANGUAGES } from '@services/audio/ttsService';

interface Props {
  visible: boolean;
  onSelect: (langCode: string) => void;
  onClose: () => void;
}

export const ListenSheet: React.FC<Props> = ({ visible, onSelect, onClose }) => {
  const { theme } = useTheme();
  const t = useT();

  return (
    <BottomSheet visible={visible} title={t('article.listenIn')} onClose={onClose}>
      <View style={styles.grid}>
        {LISTEN_LANGUAGES.map(l => (
          <Pressable
            key={l.code}
            onPress={() => onSelect(l.code)}
            android_ripple={{ color: theme.colors.surfaceVariant }}
            style={[styles.chip, { borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceVariant }]}>
            <Icon
              name={l.cloud ? 'cloud-outline' : 'cellphone'}
              size={14}
              color={l.cloud ? theme.colors.primary : theme.colors.textTertiary}
            />
            <Text style={[styles.text, { color: theme.colors.textPrimary }]}>
              {l.native}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={[styles.note, { color: theme.colors.textTertiary }]}>
        The article is translated, then read aloud. ☁ English / Hindi / Marathi use
        premium cloud voices (offline once cached); other languages use your phone’s
        voice (a one-time voice pack may be needed).
      </Text>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: { fontSize: 15, fontWeight: '600' },
  note: { fontSize: 12, marginTop: 4, lineHeight: 17 },
});
