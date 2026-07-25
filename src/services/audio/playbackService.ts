import TrackPlayer, { Event } from 'react-native-track-player';

/**
 * Background playback service — handles lock-screen / notification controls.
 * Registered in index.js via TrackPlayer.registerPlaybackService.
 */
export default async function playbackService(): Promise<void> {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.reset());
}
