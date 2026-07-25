import React from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { BottomSheet } from '@components/common/BottomSheet';
import { ErrorState } from '@components/common/states/ErrorState';
import { Icon } from '@components/common/Icon';

interface Props {
  visible: boolean;
  loading: boolean;
  points: string[] | null;
  error: boolean;
  onRetry: () => void;
  onClose: () => void;
}

/** AI summary (API §3.9) rendered as key points. */
export const SummarySheet: React.FC<Props> = ({
  visible,
  loading,
  points,
  error,
  onRetry,
  onClose,
}) => {
  const { theme } = useTheme();

  return (
    <BottomSheet visible={visible} title="Key Points" onClose={onClose}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
            Summarizing…
          </Text>
        </View>
      ) : error ? (
        <ErrorState onRetry={onRetry} compact />
      ) : (
        <ScrollView style={styles.list}>
          {(points ?? []).map((point, i) => (
            <View key={i} style={styles.row}>
              <Icon name="circle-medium" size={20} color={theme.colors.accent} />
              <Text style={[styles.point, { color: theme.colors.textPrimary }]}>
                {point}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  hint: { fontSize: 14 },
  list: { maxHeight: 360 },
  row: { flexDirection: 'row', gap: 4, marginBottom: 12, paddingRight: 8 },
  point: { flex: 1, fontSize: 15, lineHeight: 22 },
});
