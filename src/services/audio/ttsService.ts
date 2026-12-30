import ReactNativeBlobUtil from 'react-native-blob-util';
import TrackPlayer, {
  Capability,
  AppKilledPlaybackBehavior,
} from 'react-native-track-player';
import { epaperApi } from '@services/api/epaperApi';

/**
 * Cloud Text-to-Speech via the backend `/tts` endpoint (server-side neural
 * voices — no device voice packs, and the provider API key stays on the server).
 *
 * The endpoint is a POST returning binary MP3, which TrackPlayer can't stream
 * directly (it only streams GET). So we POST the text, write the MP3 to a
 * PERSISTENT cache file keyed by (voice + text), then hand the local file to
 * TrackPlayer. Cached files are reused for instant replay and offline listening.
 */

const CACHE_DIR = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/tts-cache`;
const MAX_CACHE_FILES = 40;

/** lang code → available neural voices (default = news-anchor voice). */
export const TTS_VOICES = {
  en: { male: 'en-IN-PrabhatNeural', female: 'en-IN-NeerjaNeural' },
  hi: { male: 'hi-IN-MadhurNeural', female: 'hi-IN-SwaraNeural' },
  mr: { male: 'mr-IN-ManoharNeural', female: 'mr-IN-AarohiNeural' },
} as const;

export type TtsLang = keyof typeof TTS_VOICES;

/** Resolve a lang code (en/hi/mr) to a concrete backend voice id. */
export const voiceFor = (lang: TtsLang, gender: 'male' | 'female' = 'male') =>
  TTS_VOICES[lang][gender];

/** Languages the backend has high-quality cloud voices for. */
export const CLOUD_LANGS: TtsLang[] = ['en', 'hi', 'mr'];
export const isCloudLang = (code: string): code is TtsLang =>
  (CLOUD_LANGS as string[]).includes(code);

/**
 * Every language the article can be LISTENED to in — mirrors the Translate
 * targets. `cloud: true` uses the backend neural voice; the rest fall back to
 * the device TTS engine for that language.
 */
export const LISTEN_LANGUAGES: { code: string; native: string; cloud: boolean }[] = [
  { code: 'en', native: 'English', cloud: true },
  { code: 'hi', native: 'हिंदी', cloud: true },
  { code: 'mr', native: 'मराठी', cloud: true },
  { code: 'bn', native: 'বাংলা', cloud: false },
  { code: 'ta', native: 'தமிழ்', cloud: false },
  { code: 'te', native: 'తెలుగు', cloud: false },
  { code: 'gu', native: 'ગુજરાતી', cloud: false },
  { code: 'kn', native: 'ಕನ್ನಡ', cloud: false },
  { code: 'ml', native: 'മലയാളം', cloud: false },
  { code: 'ur', native: 'اردو', cloud: false },
];

/** lang code → device TTS BCP-47 locale (used for the non-cloud fallback). */
export const BCP47: Record<string, string> = {
  en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN',
  te: 'te-IN', gu: 'gu-IN', kn: 'kn-IN', ml: 'ml-IN', ur: 'ur-IN',
};

export const LANG_LABEL: Record<string, string> = {
  en: 'English', hi: 'Hindi', mr: 'Marathi', bn: 'Bengali', ta: 'Tamil',
  te: 'Telugu', gu: 'Gujarati', kn: 'Kannada', ml: 'Malayalam', ur: 'Urdu',
};

let setupDone = false;
async function ensureSetup(): Promise<void> {
  if (setupDone) return;
  try {
    await TrackPlayer.setupPlayer({ autoHandleInterruptions: true });
  } catch {
    // "player already initialized" — safe to ignore.
  }
  await TrackPlayer.updateOptions({
    android: {
      appKilledPlaybackBehavior:
        AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
    },
    capabilities: [
      Capability.Play,
      Capability.Pause,
      Capability.Stop,
      Capability.SeekTo,
      Capability.JumpForward,
      Capability.JumpBackward,
    ],
    compactCapabilities: [Capability.Play, Capability.Pause],
    progressUpdateEventInterval: 1,
    forwardJumpInterval: 10,
    backwardJumpInterval: 10,
  });
  setupDone = true;
}

// Small stable string hash (djb2) for cache filenames.
function hashKey(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

async function ensureDir(): Promise<void> {
  if (!(await ReactNativeBlobUtil.fs.exists(CACHE_DIR))) {
    await ReactNativeBlobUtil.fs.mkdir(CACHE_DIR);
  }
}

/** Keep the cache bounded — delete the oldest files past the limit. */
async function pruneCache(): Promise<void> {
  try {
    const files = await ReactNativeBlobUtil.fs.ls(CACHE_DIR);
    if (files.length <= MAX_CACHE_FILES) return;
    const stats = await Promise.all(
      files.map(async f => {
        const p = `${CACHE_DIR}/${f}`;
        const st = await ReactNativeBlobUtil.fs.stat(p);
        return { p, t: Number(st.lastModified) || 0 };
      }),
    );
    stats.sort((a, b) => a.t - b.t);
    await Promise.all(
      stats
        .slice(0, stats.length - MAX_CACHE_FILES)
        .map(r => ReactNativeBlobUtil.fs.unlink(r.p).catch(() => {})),
    );
  } catch {
    /* best-effort */
  }
}

/** Synthesize (or reuse cached) audio for text+voice. Returns a file:// path. */
async function synthesizeToFile(text: string, voice: string): Promise<string> {
  await ensureDir();
  const path = `${CACHE_DIR}/${hashKey(`${voice}|${text}`)}.mp3`;

  // Cache hit → play instantly (also works offline).
  if (await ReactNativeBlobUtil.fs.exists(path)) {
    const st = await ReactNativeBlobUtil.fs.stat(path);
    if (Number(st.size) > 200) return `file://${path}`;
    await ReactNativeBlobUtil.fs.unlink(path).catch(() => {});
  }

  const req = epaperApi.ttsRequest(text, voice);
  const res = await ReactNativeBlobUtil.config({ path }).fetch(
    'POST',
    req.url,
    { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    JSON.stringify(req.body),
  );

  const status = res.info().status;
  if (status !== 200) {
    let msg = `Speech service error (${status}).`;
    try {
      const body = await ReactNativeBlobUtil.fs.readFile(path, 'utf8');
      const j = JSON.parse(body);
      if (j?.error) msg = j.error;
    } catch {
      /* keep default */
    }
    await ReactNativeBlobUtil.fs.unlink(path).catch(() => {});
    throw new Error(msg);
  }

  // Guard against a tiny/empty response being cached as "audio".
  const st = await ReactNativeBlobUtil.fs.stat(path);
  if (Number(st.size) < 200) {
    await ReactNativeBlobUtil.fs.unlink(path).catch(() => {});
    throw new Error('Speech service returned empty audio.');
  }

  pruneCache();
  return `file://${path}`;
}

export const ttsService = {
  /** Synthesize (cached) + start playback of an article. */
  async play(
    text: string,
    voice: string,
    meta: { id: string; title: string },
  ): Promise<void> {
    await ensureSetup();
    const url = await synthesizeToFile(text.slice(0, 5000), voice);
    await TrackPlayer.reset();
    await TrackPlayer.add({
      id: meta.id,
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
  seekTo: (seconds: number) => TrackPlayer.seekTo(Math.max(0, seconds)),
  async seekBy(delta: number): Promise<void> {
    const { position } = await TrackPlayer.getProgress();
    await TrackPlayer.seekTo(Math.max(0, position + delta));
  },
  setRate: (rate: number) => TrackPlayer.setRate(rate),
  /** Clear all cached audio (used by Settings → Clear Cache). */
  async clearCache(): Promise<void> {
    try {
      if (await ReactNativeBlobUtil.fs.exists(CACHE_DIR)) {
        await ReactNativeBlobUtil.fs.unlink(CACHE_DIR);
      }
    } catch {
      /* ignore */
    }
  },
};
