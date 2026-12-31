import React, { useCallback, useEffect } from 'react';
import { View, Text, StatusBar, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  withDelay,
  Easing,
  SharedValue,
} from 'react-native-reanimated';
import BootSplash from 'react-native-bootsplash';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';

import { prefs } from '@services/storage/storage';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import { ROUTES } from '@constants/routes';
import { BrandLogo } from '@components/common/BrandLogo';
import { GradientBackground } from '@components/common/GradientBackground';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const MIN_SPLASH_MS = 1400; // keep branding on screen a beat (2-3s total, incl. native splash)
const SPLASH_GRADIENT = ['#14213D', '#1E2D50', '#3A4F7A'];

/** A single softly drifting background orb (subtle particle/wave feel). */
const Orb: React.FC<{ size: number; left: number; top: number; delay: number; dx: number; dy: number }> = ({
  size,
  left,
  top,
  delay,
  dx,
  dy,
}) => {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [p, delay]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: p.value * dx }, { translateY: p.value * dy }, { scale: 1 + p.value * 0.15 }],
    opacity: 0.06 + p.value * 0.05,
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', left, top, width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFFFFF' },
        style,
      ]}
    />
  );
};

/** Pulsing loading dot. */
const Dot: React.FC<{ index: number; phase: SharedValue<number> }> = ({ index, phase }) => {
  const style = useAnimatedStyle(() => {
    const local = (phase.value + index * 0.22) % 1;
    const s = 0.5 + 0.5 * Math.sin(local * Math.PI * 2);
    return { opacity: 0.35 + 0.65 * s, transform: [{ scale: 0.7 + 0.5 * s }] };
  });
  return <Animated.View style={[styles.dot, style]} />;
};

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const queryClient = useQueryClient();

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.82);
  const tagOpacity = useSharedValue(0);
  const glow = useSharedValue(0);
  const dotPhase = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const tagStyle = useAnimatedStyle(() => ({ opacity: tagOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.18 + glow.value * 0.12,
    transform: [{ scale: 0.95 + glow.value * 0.12 }],
  }));

  const bootstrap = useCallback(async () => {
    const started = Date.now();
    // Warm the Home cache but DON'T block on it — Home shows skeletons if the
    // data isn't ready yet. This keeps the splash short even on a slow network.
    queryClient
      .prefetchQuery({ queryKey: queryKeys.latest, queryFn: epaperApi.getLatest })
      .catch(() => undefined);

    await BootSplash.hide({ fade: true }).catch(() => undefined);

    const elapsed = Date.now() - started;
    if (elapsed < MIN_SPLASH_MS) {
      await new Promise<void>(r => setTimeout(() => r(), MIN_SPLASH_MS - elapsed));
    }
    const onboarded = prefs.isOnboarded() && !!prefs.getLanguage();
    navigation.replace(onboarded ? ROUTES.Main : ROUTES.LanguageSelection);
  }, [navigation, queryClient]);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    scale.value = withSequence(
      withTiming(1.04, { duration: 600, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 220 }),
    );
    tagOpacity.value = withDelay(500, withTiming(1, { duration: 550 }));
    glow.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
    dotPhase.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1, false);
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#14213D" translucent />
      <GradientBackground colors={SPLASH_GRADIENT} bands={36} />

      {/* Drifting background orbs (subtle particle/wave) */}
      <Orb size={220} left={-60} top={80} delay={0} dx={30} dy={20} />
      <Orb size={160} left={width - 120} top={180} delay={800} dx={-24} dy={30} />
      <Orb size={130} left={width * 0.5 - 65} top={-40} delay={1500} dx={16} dy={26} />

      {/* Logo + brand */}
      <Animated.View style={[styles.center, logoStyle]}>
        <View style={styles.logoBox}>
          <Animated.View style={[styles.glow, glowStyle]} />
          <BrandLogo width={220} variant="onDark" />
        </View>
        <Text style={styles.appName}>ePaper</Text>
      </Animated.View>

      {/* Tagline + loading dots */}
      <Animated.View style={[styles.footer, tagStyle]}>
        <View style={styles.dots}>
          <Dot index={0} phase={dotPhase} />
          <Dot index={1} phase={dotPhase} />
          <Dot index={2} phase={dotPhase} />
        </View>
        <Text style={styles.tagline}>Your Daily Digital Newspaper</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#14213D',
    overflow: 'hidden',
  },
  center: { alignItems: 'center' },
  logoBox: { alignItems: 'center', justifyContent: 'center' },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#FFFFFF',
  },
  appName: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 3,
    marginTop: 22,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 64,
    alignItems: 'center',
    gap: 16,
  },
  dots: { flexDirection: 'row', gap: 9 },
  dot: { width: 9, height: 9, borderRadius: 4.5, backgroundColor: '#FFFFFF' },
  tagline: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
});

