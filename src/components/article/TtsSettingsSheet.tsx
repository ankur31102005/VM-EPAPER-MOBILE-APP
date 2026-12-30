import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';
import { Icon } from '@components/common/Icon';
import { useT } from '@/i18n/useT';
import { prefs } from '@services/storage/storage';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

/** Text-to-Speech defaults: cloud voice gender + default playback speed. */
export const TtsSettingsSheet: React.FC<Props> = ({ visible, onClose }) => {
  const { theme } = useTheme();
  const t = useT();
  const [gender, setGender] = useState<'male' | 'female'>(prefs.getTtsGender());
  const [speed, setSpeed] = useState(prefs.getTtsSpeed());

  const pickGender = (g: 'male' | 'female') => {
    setGender(g);
    prefs.setTtsGender(g);
  };
  const pickSpeed = (s: number) => {
    setSpeed(s);
    prefs.setTtsSpeed(s);
  };

  return (
    <BottomSheet visible={visible} title={t('settings.tts')} onClose={onClose}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{t('tts.voiceGender')}</Text>
      <View style={styles.segment}>
        {(['male', 'female'] as const).map(g => {
          const active = gender === g;
          return (
            <Pressable
              key={g}
              onPress={() => pickGender(g)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[
                styles.segItem,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surfaceVariant,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Icon
                name={g === 'male' ? 'account' : 'account-outline'}
                size={18}
                color={active ? theme.colors.onPrimary : theme.colors.textSecondary}
              />
              <Text style={[styles.segText, { color: active ? theme.colors.onPrimary : theme.colors.textSecondary }]}>
                {t(g === 'male' ? 'tts.male' : 'tts.female')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.label, { color: theme.colors.textSecondary, marginTop: 18 }]}>{t('tts.speed')}</Text>
      <View style={styles.speeds}>
        {SPEEDS.map(s => {
          const active = speed === s;
          return (
            <Pressable
              key={s}
              onPress={() => pickSpeed(s)}
              android_ripple={{ color: theme.colors.surfaceVariant }}
              style={[
                styles.speedChip,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surfaceVariant,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text style={[styles.speedText, { color: active ? theme.colors.onPrimary : theme.colors.textPrimary }]}>
                {s}x
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.note, { color: theme.colors.textTertiary }]}>
        Applies to English / Hindi / Marathi cloud voices.
      </Text>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', marginBottom: 10, letterSpacing: 0.3 },
  segment: { flexDirection: 'row', gap: 10 },
  segItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  segText: { fontSize: 14, fontWeight: '700' },
  speeds: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  speedChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  speedText: { fontSize: 14, fontWeight: '700' },
  note: { fontSize: 12, marginTop: 14, lineHeight: 17 },
});
