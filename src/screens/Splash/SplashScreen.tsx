import React, { useCallback, useEffect } from 'react';
import { View, Text, StatusBar, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import BootSplash from 'react-native-bootsplash';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';

import { prefs } from '@services/storage/storage';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import { ROUTES } from '@constants/routes';
import { BrandLogo } from '@components/common/BrandLogo';
import type { RootStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const MIN_SPLASH_MS = 1000;
const NAVY = '#1E2D50';

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const queryClient = useQueryClient();

  const logoProgress = useSharedValue(0);
  const ruleProgress = useSharedValue(0);
  const taglineProgress = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoProgress.value,
    transform: [{ translateY: 12 * (1 - logoProgress.value) }],
  }));
  const ruleStyle = useAnimatedStyle(() => ({
    width: 164 * ruleProgress.value,
    opacity: ruleProgress.value,
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineProgress.value }));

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
    logoProgress.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) });
    ruleProgress.value = withDelay(
      120,
      withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) }),
    );
    taglineProgress.value = withDelay(
      260,
      withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) }),
    );
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={NAVY} translucent />
      <Animated.View style={[styles.center, logoStyle]}>
        <View style={styles.logoBox}>
          <BrandLogo width={220} variant="onDark" />
        </View>
        <Text style={styles.appName}>ePaper</Text>
        <Animated.View style={[styles.rule, ruleStyle]} />
        <Animated.View style={taglineStyle}>
          <Text style={styles.tagline}>Your Daily Digital Newspaper</Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NAVY,
    overflow: 'hidden',
  },
  center: { alignItems: 'center' },
  logoBox: { alignItems: 'center', justifyContent: 'center' },
  appName: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 18,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(200, 205, 216, 0.7)',
    marginTop: 20,
  },
  tagline: {
    color: '#C8CDD8',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});

