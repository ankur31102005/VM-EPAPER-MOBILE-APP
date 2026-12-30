import React, { forwardRef, useImperativeHandle, useCallback } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';

export interface FlipPagerRef {
  /** Jump to a page instantly (no flip) — used by thumbnails / jump-to-page. */
  setPage: (index: number) => void;
  /** Animate a single page turn (+1 next, -1 prev). */
  flipBy: (delta: number) => void;
}

interface Props {
  count: number;
  current: number;
  /** Flip enabled only when the page isn't zoomed. */
  enabled: boolean;
  onCurrentChange: (index: number) => void;
  renderPage: (index: number) => React.ReactNode;
}

const DURATION = 340;

/**
 * A book-style 3D page-turn pager. The current page pivots around the left
 * ("spine") edge with perspective + a lift shadow, revealing the next page
 * beneath; turning back brings the previous page in. Runs on the UI thread
 * (reanimated) for 60fps. Pinch/pan zoom is preserved by disabling the flip
 * gesture while a page is zoomed.
 */
export const FlipPager = forwardRef<FlipPagerRef, Props>(
  ({ count, current, enabled, onCurrentChange, renderPage }, ref) => {
    const { width, height } = useWindowDimensions();
    // -1 = prev page coming in … 0 = rest … 1 = current page turned away (next).
    const flip = useSharedValue(0);

    const commit = useCallback(
      (delta: number) => {
        const next = Math.min(count - 1, Math.max(0, current + delta));
        flip.value = 0;
        if (next !== current) onCurrentChange(next);
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [current, count, onCurrentChange],
    );

    const flipBy = useCallback(
      (delta: number) => {
        if (delta > 0 && current >= count - 1) return;
        if (delta < 0 && current <= 0) return;
        const target = delta > 0 ? 1 : -1;
        flip.value = withTiming(
          target,
          { duration: DURATION, easing: Easing.inOut(Easing.ease) },
          finished => {
            'worklet';
            if (finished) runOnJS(commit)(delta);
          },
        );
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [current, count, commit],
    );

    useImperativeHandle(
      ref,
      () => ({
        setPage: (index: number) => {
          flip.value = 0;
          if (index !== current) onCurrentChange(index);
        },
        flipBy,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [current, onCurrentChange, flipBy],
    );

    const pan = Gesture.Pan()
      .enabled(enabled)
      .activeOffsetX([-14, 14])
      .failOffsetY([-18, 18])
      .onUpdate(e => {
        let v = -e.translationX / width; // drag left → positive (turn to next)
        if (current >= count - 1 && v > 0) v = 0;
        if (current <= 0 && v < 0) v = 0;
        flip.value = Math.max(-1, Math.min(1, v));
      })
      .onEnd(e => {
        const vx = -e.velocityX;
        const goNext = (flip.value > 0.3 || vx > 800) && current < count - 1;
        const goPrev = (flip.value < -0.3 || vx < -800) && current > 0;
        if (goNext) {
          flip.value = withTiming(1, { duration: DURATION }, f => {
            'worklet';
            if (f) runOnJS(commit)(1);
          });
        } else if (goPrev) {
          flip.value = withTiming(-1, { duration: DURATION }, f => {
            'worklet';
            if (f) runOnJS(commit)(-1);
          });
        } else {
          flip.value = withTiming(0, { duration: 200 });
        }
      });

    // Left-edge (spine) pivot with perspective — inlined per style.
    const currStyle = useAnimatedStyle(() => {
      const angle = flip.value > 0 ? flip.value * -180 : 0;
      return {
        transform: [
          { perspective: 1200 },
          { translateX: -width / 2 },
          { rotateY: `${angle}deg` },
          { translateX: width / 2 },
        ],
        backfaceVisibility: 'hidden',
        zIndex: 2,
      };
    });
    const prevStyle = useAnimatedStyle(() => {
      const angle = flip.value < 0 ? -180 * (1 + flip.value) : -180;
      return {
        transform: [
          { perspective: 1200 },
          { translateX: -width / 2 },
          { rotateY: `${angle}deg` },
          { translateX: width / 2 },
        ],
        backfaceVisibility: 'hidden',
        zIndex: 3,
      };
    });

    // Lift shadow on the turning page (darkest mid-flip).
    const currShadow = useAnimatedStyle(() => ({
      opacity: flip.value > 0 ? Math.sin(flip.value * Math.PI) * 0.35 : 0,
    }));
    const prevShadow = useAnimatedStyle(() => ({
      opacity: flip.value < 0 ? Math.sin(-flip.value * Math.PI) * 0.35 : 0,
    }));

    return (
      <GestureDetector gesture={pan}>
        <View style={{ width, height }} collapsable={false}>
          {/* Next page — revealed as the current page turns away. */}
          {current < count - 1 && (
            <View style={StyleSheet.absoluteFill}>{renderPage(current + 1)}</View>
          )}

          {/* Current page (turns forward). */}
          <Animated.View style={[StyleSheet.absoluteFill, currStyle]}>
            {renderPage(current)}
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shadow, currShadow]} />
          </Animated.View>

          {/* Previous page (turns back in). */}
          {current > 0 && (
            <Animated.View style={[StyleSheet.absoluteFill, prevStyle]}>
              {renderPage(current - 1)}
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shadow, prevShadow]} />
            </Animated.View>
          )}
        </View>
      </GestureDetector>
    );
  },
);

FlipPager.displayName = 'FlipPager';

const styles = StyleSheet.create({
  shadow: { backgroundColor: '#000' },
});
