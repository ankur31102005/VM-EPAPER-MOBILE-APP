import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';

interface Props {
  /** Black alpha at the top edge (0..1). */
  from?: number;
  /** Black alpha at the bottom edge (0..1). */
  to?: number;
  bands?: number;
}

/**
 * Vertical black alpha-gradient scrim (top → bottom) without any native lib —
 * used behind the reader's top/bottom chrome for a cinematic fade instead of a
 * flat translucent bar.
 */
export const Scrim: React.FC<Props> = ({ from = 0.65, to = 0, bands = 16 }) => {
  const strip = useMemo(
    () =>
      Array.from({ length: bands }, (_, i) => {
        const t = bands === 1 ? 0 : i / (bands - 1);
        const a = from + (to - from) * t;
        return `rgba(0,0,0,${a.toFixed(3)})`;
      }),
    [from, to, bands],
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {strip.map((c, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
};
