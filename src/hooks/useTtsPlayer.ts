import { useCallback, useRef, useState } from 'react';
import {
  State,
  usePlaybackState,
  useProgress,
} from 'react-native-track-player';
import { ttsService } from '@services/audio/ttsService';
import { deviceTts } from '@services/audio/deviceTts';
import { prefs } from '@services/storage/storage';

export type PlayerStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error';

const RATES = [1, 1.25, 1.5, 2, 0.75];

export type PlayRequest = { id: string; title: string; text: string } & (
  | { engine: 'cloud'; voice: string }
  | { engine: 'device'; locale: string; label: string }
);

/**
 * Reactive controller for article Listen. Two engines behind one interface:
 *  - 'cloud'  → backend neural voice via TrackPlayer (full seek + speed).
 *  - 'device' → phone TTS for languages the backend has no voice for
 *               (play/pause/stop only; not seekable).
 * `seekable` tells the UI which controls to show.
 */
export const useTtsPlayer = () => {
  const playback = usePlaybackState();
  const progress = useProgress(250);

  const [engine, setEngine] = useState<'cloud' | 'device'>('cloud');
  const [deviceStatus, setDeviceStatus] = useState<PlayerStatus>('idle');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rate, setRateValue] = useState(() => prefs.getTtsSpeed());
  const [activeId, setActiveId] = useState<string | null>(null);
  const lastReq = useRef<PlayRequest | null>(null);

  const cloudState = (playback as { state?: State })?.state;

  let status: PlayerStatus;
  if (loading) status = 'loading';
  else if (error) status = 'error';
  else if (engine === 'device') status = deviceStatus;
  else if (cloudState === State.Playing) status = 'playing';
  else if (cloudState === State.Paused) status = 'paused';
  else if (cloudState === State.Buffering || cloudState === State.Loading) status = 'buffering';
  else if (cloudState === State.Ended || cloudState === State.Stopped) status = 'ended';
  else status = activeId ? 'paused' : 'idle';

  const seekable = engine === 'cloud';

  const play = useCallback(
    async (req: PlayRequest) => {
      setError(null);
      setActiveId(req.id);
      setEngine(req.engine);
      lastReq.current = req;

      // Always stop BOTH engines before starting a new one, so switching
      // languages never leaves the previous audio playing.
      deviceTts.stop();
      await ttsService.stop().catch(() => {});

      if (req.engine === 'cloud') {
        setLoading(true);
        try {
          await ttsService.play(req.text, req.voice, { id: req.id, title: req.title });
          if (rate !== 1) await ttsService.setRate(rate);
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Could not play audio.');
        } finally {
          setLoading(false);
        }
      } else {
        setDeviceStatus('buffering');
        deviceTts.speak(req.text, req.locale, req.label, {
          onStart: () => setDeviceStatus('playing'),
          onDone: () => setDeviceStatus('ended'),
          onError: msg => {
            setError(msg);
            setDeviceStatus('error');
          },
        });
      }
    },
    [rate],
  );

  const retry = useCallback(() => {
    if (lastReq.current) play(lastReq.current);
  }, [play]);

  const pause = useCallback(() => {
    if (engine === 'device') {
      deviceTts.pause();
      setDeviceStatus('paused');
    } else {
      ttsService.pause();
    }
  }, [engine]);

  const resume = useCallback(async () => {
    if (engine === 'device') {
      deviceTts.resume();
      setDeviceStatus('playing');
    } else {
      if (status === 'ended') await ttsService.seekTo(0);
      ttsService.resume();
    }
  }, [engine, status]);

  const stop = useCallback(async () => {
    // Stop both engines regardless of which one is active — robust against any
    // lingering playback (fixes device-TTS audio not stopping).
    deviceTts.stop();
    await ttsService.stop().catch(() => {});
    setDeviceStatus('idle');
    setActiveId(null);
    setError(null);
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      if (seekable) ttsService.seekTo(seconds);
    },
    [seekable],
  );

  const seekBy = useCallback(
    (delta: number) => {
      if (seekable) ttsService.seekBy(delta);
    },
    [seekable],
  );

  const cycleRate = useCallback(() => {
    if (!seekable) return;
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRateValue(next);
    ttsService.setRate(next);
  }, [rate, seekable]);

  return {
    status,
    seekable,
    activeId,
    position: progress.position,
    duration: progress.duration,
    rate,
    error,
    play,
    pause,
    resume,
    stop,
    seekTo,
    seekBy,
    cycleRate,
    retry,
  };
};
