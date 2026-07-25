import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import type { ApiError } from '@app-types/epaper';

interface Props {
  error?: ApiError | null;
  onRetry?: () => void;
  compact?: boolean;
}

/** Standard error view with retry — used by every data-backed screen. */
export const ErrorState: React.FC<Props> = ({ error, onRetry, compact }) => {
  const { theme } = useTheme();
  const isNetwork = error?.isNetwork;

  return (
    <View style={[styles.c, { padding: compact ? 16 : 32 }]}>
      <Icon
        name={isNetwork ? 'wifi-off' : 'alert-circle-outline'}
        size={compact ? 32 : 48}
        color={theme.colors.textTertiary}
      />
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {isNetwork ? 'No internet connection' : 'Something went wrong'}
      </Text>
      <Text style={[styles.msg, { color: theme.colors.textSecondary }]}>
        {error?.message ?? 'Please try again.'}
      </Text>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          android_ripple={{ color: theme.colors.accentContainer }}
          style={[styles.btn, { backgroundColor: theme.colors.accent }]}>
          <Icon name="refresh" size={18} color={theme.colors.onAccent} />
          <Text style={[styles.btnText, { color: theme.colors.onAccent }]}>
            Retry
          </Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  c: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 17, fontWeight: '700', marginTop: 8 },
  msg: { fontSize: 14, textAlign: 'center' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    marginTop: 12,
  },
  btnText: { fontSize: 15, fontWeight: '600' },
});
