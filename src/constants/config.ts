export const APP_NAME = 'Vidyarthi Mitra ePaper';

export const APP_VERSION = '2.2.0';

export const API_BASE_URL = 'https://vidyarthimitra.org/api/epaper';

/** External links used in Settings (update to the real pages when available). */
export const FEEDBACK_EMAIL = 'vidyarthi.mitra1@gmail.com';
export const PRIVACY_URL = 'https://vidyarthimitra.org/privacy-policy';
export const TERMS_URL = 'https://vidyarthimitra.org/terms-and-conditions';

/**
 * Advertisements API host (public, no auth). Endpoints are under `/api/v1/ads`.
 * See the ads integration doc. Change only if the domain changes.
 */
export const ADS_BASE_URL = 'https://vidyarthimitra.org';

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
  ttsGender: 'pref.ttsGender',
  ttsSpeed: 'pref.ttsSpeed',
  onboarded: 'pref.onboarded',
  profile: 'data.profile',
  bookmarks: 'data.bookmarks',
  downloads: 'data.downloads',
  readingHistory: 'data.readingHistory',
} as const;
