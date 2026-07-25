import React, { useCallback, useEffect } from 'react';
import { View, Text, StatusBar, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import BootSplash from 'react-native-bootsplash';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';

import { useTheme } from '@context/ThemeContext';
import { prefs } from '@services/storage/storage';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import { ROUTES } from '@constants/routes';
import { BrandLogo } from '@components/common/BrandLogo';
import type { RootStackParamList } from '@navigation/types';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const MIN_SPLASH_MS = 1400; // keep branding on screen a beat, even on fast networks

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const queryClient = useQueryClient();

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.85);
  const tagOpacity = useSharedValue(0);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const tagStyle = useAnimatedStyle(() => ({ opacity: tagOpacity.value }));

  const bootstrap = useCallback(async () => {
    const started = Date.now();

    // Warm the cache so Home opens instantly. Never let a failure block routing.
    const prefetch = queryClient
      .prefetchQuery({
        queryKey: queryKeys.latest,
        queryFn: epaperApi.getLatest,
      })
      .catch(() => undefined);

    await BootSplash.hide({ fade: true });
    await prefetch;

    const elapsed = Date.now() - started;
    if (elapsed < MIN_SPLASH_MS) {
      await new Promise<void>(r => setTimeout(r, MIN_SPLASH_MS - elapsed));
    }

    const onboarded = prefs.isOnboarded() && !!prefs.getLanguage();
    navigation.replace(onboarded ? ROUTES.Main : ROUTES.LanguageSelection);
  }, [navigation, queryClient]);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) });
    scale.value = withSequence(
      withTiming(1.04, { duration: 550, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 200 }),
    );
    tagOpacity.value = withDelay(450, withTiming(1, { duration: 500 }));
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.colors.primaryDark}
      />
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <BrandLogo width={220} variant="onDark" />
        <Text style={styles.appName}>ePaper</Text>
      </Animated.View>

      <Animated.View style={[styles.footer, tagStyle]}>
        <ActivityIndicator color={theme.colors.accent} />
        <Text style={styles.tagline}>आपका डिजिटल समाचार पत्र</Text>
      </Animated.View>
    </View>
  );
};
