import ReactNativeBlobUtil from 'react-native-blob-util';
import TrackPlayer, { Capability } from 'react-native-track-player';
import { epaperApi } from '@services/api/epaperApi';

/**
 * The /tts endpoint is a POST that returns binary MP3, which TrackPlayer can't
 * stream directly (it only does GET). So we POST the text, write the MP3 to a
 * temp file, then hand the local file to TrackPlayer.
 */

let setupDone = false;

async function ensureSetup(): Promise<void> {
  if (setupDone) return;
  await TrackPlayer.setupPlayer();
  await TrackPlayer.updateOptions({
    capabilities: [Capability.Play, Capability.Pause, Capability.Stop],
    compactCapabilities: [Capability.Play, Capability.Pause],
  });
  setupDone = true;
}

async function synthesizeToFile(text: string, voice?: string): Promise<string> {
  const req = epaperApi.ttsRequest(text, voice);
  const res = await ReactNativeBlobUtil.config({
    fileCache: true,
    appendExt: 'mp3',
  }).fetch('POST', req.url, { 'Content-Type': 'application/json' }, JSON.stringify(req.body));
  return `file://${res.path()}`;
}

export const tts = {
  async play(
    text: string,
    voice: string | undefined,
    meta: { title: string },
  ): Promise<void> {
    await ensureSetup();
    const url = await synthesizeToFile(text, voice);
    await TrackPlayer.reset();
    await TrackPlayer.add({
      id: 'tts-article',
      url,
      title: meta.title,
      artist: 'Vidyarthi Mitra ePaper',
    });
    await TrackPlayer.play();
  },
  pause: () => TrackPlayer.pause(),
  resume: () => TrackPlayer.play(),
  async stop(): Promise<void> {
    await TrackPlayer.reset();
  },
};
