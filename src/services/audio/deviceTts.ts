/**
 * Device TTS fallback (expo-speech) — used only for languages the backend has
 * no cloud voice for (Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam,
 * Urdu). Loaded lazily and guarded so a build without the module fails softly.
 */

export interface DeviceTtsHandlers {
  onStart?: () => void;
  onDone?: () => void;
  onError?: (message: string) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Speech: any = null;
function getSpeech() {
  if (!Speech) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Speech = require('expo-speech');
  }
  return Speech;
}

export const deviceTts = {
  async speak(
    text: string,
    locale: string,
    label: string,
    h: DeviceTtsHandlers,
  ): Promise<void> {
    let S;
    try {
      S = getSpeech();
    } catch {
      h.onError?.('Speech is unavailable on this build.');
      return;
    }
    try {
      S.stop();
      const prefix = locale.split('-')[0].toLowerCase();
      let voiceLang = locale;
      let voiceId: string | undefined;

      try {
        const voices = (await S.getAvailableVoicesAsync()) || [];
        const exact = voices.find(
          (v: { language?: string }) => (v.language || '').toLowerCase() === locale.toLowerCase(),
        );
        const loose = voices.find(
          (v: { language?: string }) => (v.language || '').toLowerCase().startsWith(prefix),
        );
        const match = exact || loose;
        if (match) {
          voiceId = match.identifier;
          voiceLang = match.language || locale;
        } else {
          h.onError?.(
            `Your phone has no ${label} voice installed. Add it in Settings → System → ` +
              `Languages → Text-to-speech, then try again.`,
          );
          return;
        }
      } catch {
        // Engine can't enumerate voices — try speaking anyway.
      }

      S.speak(text.slice(0, 3900), {
        language: voiceLang,
        voice: voiceId,
        onStart: () => h.onStart?.(),
        onDone: () => h.onDone?.(),
        onStopped: () => h.onDone?.(),
        onError: () => h.onError?.('Could not play audio for this language.'),
      });
    } catch {
      h.onError?.('Could not start speech.');
    }
  },
  pause() {
    try {
      getSpeech().pause();
    } catch {
      /* ignore */
    }
  },
  resume() {
    try {
      getSpeech().resume();
    } catch {
      /* ignore */
    }
  },
  stop() {
    try {
      getSpeech().stop();
    } catch {
      /* ignore */
    }
  },
};
