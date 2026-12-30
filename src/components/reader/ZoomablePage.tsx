import React, { useEffect, useState } from 'react';
import { useWindowDimensions, StyleSheet, Image, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';
import type { ArticleBlock } from '@app-types/epaper';

interface Props {
  uri: string;
  active: boolean;
  onZoomChange: (zoomed: boolean) => void;
  onTap: () => void;
  panEnabled: boolean;
  /** Article hotspots for this page (with x/y/w/h in natural image pixels). */
  blocks?: ArticleBlock[];
  onBlockPress?: (block: ArticleBlock) => void;
  /** Outline the tappable article regions so the user can see them. */
  showBoxes?: boolean;
  /**
   * Size of the coordinate space the block x/y/w/h are expressed in (NOT the
   * image's pixel size). The canvas is NOT proportional to the page image
   * (e.g. canvas ~794×1095 vs image 2236×3973), so x and y must be scaled
   * INDEPENDENTLY — otherwise hotspots drift vertically down the page.
   */
  canvasWidth?: number;
  canvasHeight?: number;
}

const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;

/**
 * A single edition page: pinch/double-tap zoom, pan-when-zoomed, and — when
 * block geometry is available — tappable article hotspots overlaid on the image
 * (scaled to the rendered page and moving with the zoom transform).
 */
export const ZoomablePage: React.FC<Props> = ({
  uri,
  active,
  onZoomChange,
  onTap,
  panEnabled,
  blocks,
  onBlockPress,
  showBoxes,
  canvasWidth,
  canvasHeight,
}) => {
  const { width, height } = useWindowDimensions();
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);

  // Resolve the page image's natural pixel size (needed to scale hotspots).
  // Image.getSize is the primary source, but it can fail (cache/CDN); FastImage's
  // onLoad below is a reliable fallback so hotspots always render.
  useEffect(() => {
    let alive = true;
    setNatural(null);
    Image.getSize(
      uri,
      (w, h) => alive && w > 0 && h > 0 && setNatural({ w, h }),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [uri]);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const stx = useSharedValue(0);
  const sty = useSharedValue(0);
  useEffect(() => {
    if (!active) {
      scale.value = withTiming(1);
      savedScale.value = 1;
      tx.value = withTiming(0);
      ty.value = withTiming(0);
      stx.value = 0;
      sty.value = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const clamp = () => {
    'worklet';
    const maxX = ((scale.value - 1) * width) / 2;
    const maxY = ((scale.value - 1) * height) / 2;
    tx.value = Math.min(maxX, Math.max(-maxX, tx.value));
    ty.value = Math.min(maxY, Math.max(-maxY, ty.value));
  };

  const reset = () => {
    'worklet';
    scale.value = withTiming(1);
    savedScale.value = 1;
    tx.value = withTiming(0);
    ty.value = withTiming(0);
    stx.value = 0;
    sty.value = 0;
    runOnJS(onZoomChange)(false);
  };

  const pinch = Gesture.Pinch()
    .onUpdate(e => {
      scale.value = Math.min(MAX_SCALE, Math.max(1, savedScale.value * e.scale));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value <= 1) reset();
      else {
        clamp();
        runOnJS(onZoomChange)(true);
      }
    });

  const pan = Gesture.Pan()
    .averageTouches(true)
    .enabled(panEnabled)
    .onUpdate(e => {
      if (scale.value > 1) {
        tx.value = stx.value + e.translationX;
        ty.value = sty.value + e.translationY;
        clamp();
      }
    })
    .onEnd(() => {
      stx.value = tx.value;
      sty.value = ty.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(250)
    .onEnd(() => {
      if (scale.value > 1) reset();
      else {
        scale.value = withTiming(DOUBLE_TAP_SCALE);
        savedScale.value = DOUBLE_TAP_SCALE;
        runOnJS(onZoomChange)(true);
      }
    });

  // Note: single-tap is handled by RN Pressables below (background = chrome
  // toggle, hotspots = open article). Keeping it out of the gesture system lets
  // the hotspot Pressables actually receive taps. Pinch/pan/double-tap stay here.
  const composed = Gesture.Simultaneous(pinch, pan, doubleTap);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
    ],
  }));

  // Fit the natural image into the screen (contain) → gives the rendered size
  // and the scale factor from natural pixels to on-screen dp.
  let fittedW = width;
  let fittedH = height;
  let sx = 1;
  let sy = 1;
  if (natural && natural.w > 0 && natural.h > 0) {
    const imageAR = natural.w / natural.h;
    const screenAR = width / height;
    if (imageAR > screenAR) {
      fittedW = width;
      fittedH = width / imageAR;
    } else {
      fittedH = height;
      fittedW = height * imageAR;
    }
    // Block coords live in a canvas (~794×1095) whose aspect ratio differs from
    // the page image (2236×3973). Scale x by the canvas WIDTH and y by the
    // canvas HEIGHT separately, so hotspots line up horizontally AND vertically.
    const refW = canvasWidth && canvasWidth > 0 ? canvasWidth : natural.w;
    const refH = canvasHeight && canvasHeight > 0 ? canvasHeight : natural.h;
    sx = fittedW / refW;
    sy = fittedH / refH;
  }

  const hasHotspots = !!natural && !!blocks && blocks.length > 0 && !!onBlockPress;

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[styles.page, { width, height }, animStyle]}>
        <Animated.View style={{ width: fittedW, height: fittedH }}>
          {/* Background: tapping empty page area toggles the reader chrome. */}
          <Pressable onPress={onTap} style={{ width: fittedW, height: fittedH }}>
            <FastImage
              source={{ uri, priority: FastImage.priority.high }}
              style={{ width: fittedW, height: fittedH }}
              resizeMode={FastImage.resizeMode.contain}
              onLoad={e => {
                const { width: w, height: h } = e.nativeEvent;
                if (w > 0 && h > 0) setNatural(prev => prev ?? { w, h });
              }}
            />
          </Pressable>
          {/* Hotspots sit on top of the background, so they capture taps first. */}
          {hasHotspots &&
            blocks!.map((b, i) => {
              const { x, y, w, h } = b;
              if (x == null || y == null || w == null || h == null) return null;
              return (
                <Pressable
                  key={`hs-${b.article_id}-${i}`}
                  onPress={() => onBlockPress!(b)}
                  style={({ pressed }) => [
                    styles.hotspot,
                    { left: x * sx, top: y * sy, width: w * sx, height: h * sy },
                    showBoxes && styles.hotspotOutline,
                    pressed && styles.hotspotPressed,
                  ]}
                />
              );
            })}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  page: { alignItems: 'center', justifyContent: 'center' },
  hotspot: { position: 'absolute' },
  hotspotOutline: {
    borderWidth: 1.5,
    borderColor: 'rgba(245,130,31,0.9)',
    backgroundColor: 'rgba(245,130,31,0.12)',
    borderRadius: 3,
  },
  hotspotPressed: { backgroundColor: 'rgba(245,130,31,0.28)' },
});
