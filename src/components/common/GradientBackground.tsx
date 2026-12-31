import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';

interface Props {
  /** Hex color stops, top → bottom (e.g. ['#14213D','#1E2D50','#3A4F7A']). */
  colors: string[];
  /** Number of interpolation bands — higher = smoother. */
  bands?: number;
}

const hexToRgb = (h: string): [number, number, number] => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

const colorAt = (stops: [number, number, number][], t: number): string => {
  const seg = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(seg));
  const lt = seg - i;
  const [r1, g1, b1] = stops[i];
  const [r2, g2, b2] = stops[i + 1];
  return `rgb(${lerp(r1, r2, lt)},${lerp(g1, g2, lt)},${lerp(b1, b2, lt)})`;
};

/**
 * A smooth vertical gradient without any native lib — renders N thin color
 * bands interpolated through the given stops. Fills its parent (absoluteFill),
 * so give the parent `overflow: 'hidden'` (+ borderRadius) to shape it.
 */
export const GradientBackground: React.FC<Props> = ({ colors, bands = 28 }) => {
  const rgb = useMemo(() => colors.map(hexToRgb), [colors]);
  const strip = useMemo(
    () => Array.from({ length: bands }, (_, i) => colorAt(rgb, bands === 1 ? 0 : i / (bands - 1))),
    [rgb, bands],
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {strip.map((c, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
};

/** The app's brand gradient (navy → steel → slate), derived from the logo. */
export const BRAND_GRADIENT = ['#14213D', '#1E2D50', '#3A4F7A'];

