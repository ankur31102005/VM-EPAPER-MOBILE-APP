import { MMKV } from 'react-native-mmkv';
import { STORAGE_KEYS, LanguageCode } from '@constants/config';

/** App-wide fast key/value store (settings, prefs, small cached data). */
export const storage = new MMKV({ id: 'vm-epaper' });

export const prefs = {
  getLanguage(): LanguageCode | undefined {
    return storage.getString(STORAGE_KEYS.language) as LanguageCode | undefined;
  },
  setLanguage(lang: LanguageCode) {
    storage.set(STORAGE_KEYS.language, lang);
  },
  isOnboarded(): boolean {
    return storage.getBoolean(STORAGE_KEYS.onboarded) ?? false;
  },
  setOnboarded(value: boolean) {
    storage.set(STORAGE_KEYS.onboarded, value);
  },
  getThemeMode(): 'light' | 'dark' | 'system' {
    return (
      (storage.getString(STORAGE_KEYS.theme) as
        | 'light'
        | 'dark'
        | 'system'
        | undefined) ?? 'system'
    );
  },
  setThemeMode(mode: 'light' | 'dark' | 'system') {
    storage.set(STORAGE_KEYS.theme, mode);
  },
  /** Default TTS voice ({ id, name }) or null for auto. */
  getTtsVoice(): { id: string; name: string } | null {
    const raw = storage.getString(STORAGE_KEYS.ttsVoice);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setTtsVoice(voice: { id: string; name: string } | null) {
    if (voice) storage.set(STORAGE_KEYS.ttsVoice, JSON.stringify(voice));
    else storage.delete(STORAGE_KEYS.ttsVoice);
  },

  /** Default TTS voice gender for cloud voices. */
  getTtsGender(): 'male' | 'female' {
    return (storage.getString(STORAGE_KEYS.ttsGender) as 'male' | 'female') ?? 'male';
  },
  setTtsGender(gender: 'male' | 'female') {
    storage.set(STORAGE_KEYS.ttsGender, gender);
  },
  /** Default playback speed for TTS. */
  getTtsSpeed(): number {
    return storage.getNumber(STORAGE_KEYS.ttsSpeed) ?? 1;
  },
  setTtsSpeed(speed: number) {
    storage.set(STORAGE_KEYS.ttsSpeed, speed);
  },

  /** Local user profile (guest-editable; not synced to a server). */
  getProfile(): { name: string; email: string; mobile: string; photoUri?: string } {
    const raw = storage.getString(STORAGE_KEYS.profile);
    try {
      return raw
        ? JSON.parse(raw)
        : { name: '', email: '', mobile: '' };
    } catch {
      return { name: '', email: '', mobile: '' };
    }
  },
  setProfile(profile: { name: string; email: string; mobile: string; photoUri?: string }) {
    storage.set(STORAGE_KEYS.profile, JSON.stringify(profile));
  },
};
