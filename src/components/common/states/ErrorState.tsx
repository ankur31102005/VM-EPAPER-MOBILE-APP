import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';
import { AnimatedPressable } from '@components/common/AnimatedPressable';
import type { ApiError } from '@app-types/epaper';

interface Props {
  error?: ApiError | null;
  onRetry?: () => void;
  compact?: boolean;
}

// A soft, transparent tint of a solid color for the icon circle.
const tint = (hex: string) => `${hex}22`;

/** Standard error view with retry — used by every data-backed screen. */
export const ErrorState: React.FC<Props> = ({ error, onRetry, compact }) => {
  const { theme } = useTheme();
  const isNetwork = error?.isNetwork;
  const color = isNetwork ? theme.colors.accent : theme.colors.error;
  const circle = compact ? 64 : 88;

  return (
    <Animated.View entering={FadeIn.duration(300)} style={[styles.c, { padding: compact ? 16 : 32 }]}>
      <View
        style={[
          styles.circle,
          { width: circle, height: circle, borderRadius: circle / 2, backgroundColor: tint(color) },
        ]}>
        <Icon name={isNetwork ? 'wifi-off' : 'alert-circle-outline'} size={compact ? 30 : 38} color={color} />
      </View>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {isNetwork ? 'No internet connection' : 'Something went wrong'}
      </Text>
      <Text style={[styles.msg, { color: theme.colors.textSecondary }]}>
        {error?.message ?? 'Please try again.'}
      </Text>
      {onRetry && (
        <AnimatedPressable
          onPress={onRetry}
          android_ripple={{ color: theme.colors.accentContainer }}
          style={[styles.btn, { backgroundColor: theme.colors.accent }]}>
          <Icon name="refresh" size={18} color={theme.colors.onAccent} />
          <Text style={[styles.btnText, { color: theme.colors.onAccent }]}>Retry</Text>
        </AnimatedPressable>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  c: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  circle: { alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  title: { fontSize: 17, fontWeight: '800', marginTop: 2, letterSpacing: 0.2 },
  msg: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 300 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
    marginTop: 14,
  },
  btnText: { fontSize: 15, fontWeight: '700' },
});
