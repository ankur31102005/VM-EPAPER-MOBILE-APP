import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import { Icon } from '@components/common/Icon';

export type ToastType = 'success' | 'error' | 'info';

interface Props {
  visible: boolean;
  message: string;
  type?: ToastType;
  onHide: () => void;
  duration?: number;
}

/**
 * Lightweight in-app toast — a floating pill that fades/slides up, auto-hides,
 * and works identically on Android & iOS (no native Toast dependency).
 */
export const Toast: React.FC<Props> = ({ visible, message, type = 'info', onHide, duration = 2600 }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;
    progress.value = withTiming(1, { duration: 220 });
    const timer = setTimeout(() => {
      progress.value = withTiming(0, { duration: 220 }, finished => {
        if (finished) runOnJS(onHide)();
      });
    }, duration);
    return () => clearTimeout(timer);
  }, [visible, duration, onHide, progress]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 24 }],
  }));

  if (!visible) return null;

  const bg =
    type === 'success' ? theme.colors.success
    : type === 'error' ? theme.colors.error
    : theme.colors.primary;
  const icon =
    type === 'success' ? 'check-circle'
    : type === 'error' ? 'alert-circle'
    : 'information';

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { backgroundColor: bg, bottom: insets.bottom + 24 }, animStyle]}>
      <Icon name={icon} size={19} color="#FFFFFF" />
      <Text style={styles.text} numberOfLines={2}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    zIndex: 1000,
  },
  text: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', flex: 1 },
});
