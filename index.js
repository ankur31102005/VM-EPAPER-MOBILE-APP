/**
 * @format
 */
// Expo Dev Client — enables the dev launcher (QR / LAN loading over Wi-Fi).
import 'expo-dev-client';

// Silence @react-native-firebase v21 namespaced-API deprecation warnings.
globalThis.RNFB_SILENCE_MODULAR_DEPRECATION_WARNINGS = true;

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import TrackPlayer from 'react-native-track-player';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);

// Background audio (Text-to-Speech) playback service.
TrackPlayer.registerPlaybackService(() => require('./src/services/audio/playbackService').default);

// FCM background/quit-state handler — guarded so it's a no-op until Firebase is configured.
try {
  const messaging = require('@react-native-firebase/messaging').default;
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    require('./src/services/firebase/messaging').storeMessage(remoteMessage);
  });
} catch {
  // Firebase not set up yet (deployment module).
}
