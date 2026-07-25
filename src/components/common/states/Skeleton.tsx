import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '@context/ThemeContext';

interface Props {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: ViewStyle;
}

/** Shimmering placeholder block for loading states. */
export const Skeleton: React.FC<Props> = ({
  width = '100%',
  height = 16,
  radius = 8,
  style,
}) => {
  const { theme } = useTheme();
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: theme.colors.skeleton },
        animStyle,
        style,
      ]}
    />
  );
};

export const SkeletonGroup: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <View style={styles.group}>{children}</View>;

const styles = StyleSheet.create({
  group: { gap: 12 },
});
