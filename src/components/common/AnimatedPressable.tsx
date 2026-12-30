import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const AP = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Scale target while pressed (default 0.97 — subtle). */
  scaleTo?: number;
  children?: React.ReactNode;
}

/**
 * Pressable with a subtle press-in scale (runs on the UI thread for 60fps) while
 * keeping the native ripple. Drop-in replacement for <Pressable> on buttons and
 * cards — layout is unchanged, only the press feedback is added.
 */
export const AnimatedPressable: React.FC<Props> = ({
  style,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  children,
  ...rest
}) => {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AP
      {...rest}
      onPressIn={e => {
        scale.value = withTiming(scaleTo, { duration: 90, easing: Easing.out(Easing.quad) });
        onPressIn?.(e);
      }}
      onPressOut={e => {
        scale.value = withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) });
        onPressOut?.(e);
      }}
      style={[style, animStyle]}>
      {children}
    </AP>
  );
};
