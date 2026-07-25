import React from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';
import { Icon } from '@components/common/Icon';
import { ErrorState } from '@components/common/states/ErrorState';
import { useTtsVoices } from '@hooks/useTtsVoices';
import type { TtsVoice } from '@app-types/epaper';

interface Props {
  visible: boolean;
  selectedId: string | null;
  onSelect: (voice: TtsVoice | null) => void;
  onClose: () => void;
}

/** Choose a TTS voice (API §3.11), or Auto (backend picks by language). */
export const VoicePickerSheet: React.FC<Props> = ({
  visible,
  selectedId,
  onSelect,
  onClose,
}) => {
  const { theme } = useTheme();
  const voices = useTtsVoices(visible);

  return (
    <BottomSheet visible={visible} title="Choose Voice" onClose={onClose}>
      {voices.isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      ) : voices.isError ? (
        <ErrorState error={voices.error} onRetry={voices.refetch} compact />
      ) : (
        <ScrollView style={styles.list}>
          <Row
            label="Auto (detect language)"
            sub="Recommended"
            active={selectedId === null}
            onPress={() => onSelect(null)}
          />
          {(voices.data ?? []).map(v => (
            <Row
              key={v.id}
              label={v.name}
              sub={`${v.gender} · ${v.style}`}
              active={selectedId === v.id}
              onPress={() => onSelect(v)}
            />
          ))}
        </ScrollView>
      )}
    </BottomSheet>
  );
};

const Row: React.FC<{
  label: string;
  sub: string;
  active: boolean;
  onPress: () => void;
}> = ({ label, sub, active, onPress }) => {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: theme.colors.surfaceVariant }}
      style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.sub, { color: theme.colors.textSecondary }]}>{sub}</Text>
      </View>
      {active && <Icon name="check" size={20} color={theme.colors.accent} />}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: 24 },
  list: { maxHeight: 380 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  label: { fontSize: 15, fontWeight: '600' },
  sub: { fontSize: 12, textTransform: 'capitalize', marginTop: 2 },
});
