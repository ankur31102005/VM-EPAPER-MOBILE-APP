import { useCallback, useState } from 'react';
import { Event, useTrackPlayerEvents } from 'react-native-track-player';
import { tts } from '@services/audio/ttsService';

export type TtsStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

/** Controls Text-to-Speech playback for a piece of article text. */
export const useTts = () => {
  const [status, setStatus] = useState<TtsStatus>('idle');

  // Reset to idle when the audio finishes.
  useTrackPlayerEvents([Event.PlaybackQueueEnded], () => setStatus('idle'));

  const play = useCallback(
    async (text: string, voice: string | undefined, title: string) => {
      try {
        setStatus('loading');
        await tts.play(text, voice, { title });
        setStatus('playing');
      } catch {
        setStatus('error');
      }
    },
    [],
  );

  const pause = useCallback(async () => {
    await tts.pause();
    setStatus('paused');
  }, []);

  const resume = useCallback(async () => {
    await tts.resume();
    setStatus('playing');
  }, []);

  const stop = useCallback(async () => {
    await tts.stop();
    setStatus('idle');
  }, []);

  return { status, play, pause, resume, stop };
};
