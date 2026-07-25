export const APP_NAME = 'Vidyarthi Mitra ePaper';

export const API_BASE_URL = 'https://vidyarthimitra.org/api/epaper';

export const APP_ENV = 'production';

export const API_TIMEOUT_MS = 15000;

/** Supported edition languages (must match backend `language` values). */
export const LANGUAGES = [
  { code: 'Hindi', short: 'hi', label: 'हिंदी', english: 'Hindi' },
  { code: 'Marathi', short: 'mr', label: 'मराठी', english: 'Marathi' },
  { code: 'English', short: 'en', label: 'English', english: 'English' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

/** MMKV storage keys (single source of truth). */
export const STORAGE_KEYS = {
  language: 'pref.language',
  theme: 'pref.theme',
  ttsVoice: 'pref.ttsVoice',
  onboarded: 'pref.onboarded',
  bookmarks: 'data.bookmarks',
  downloads: 'data.downloads',
  readingHistory: 'data.readingHistory',
} as const;
