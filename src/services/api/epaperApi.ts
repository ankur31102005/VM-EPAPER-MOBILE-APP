import { apiClient } from './client';
import type {
  EditionSummary,
  EditionDetail,
  LanguageOption,
  ArticleDetail,
  ViewCount,
  TtsVoice,
  LanguageName,
} from '@app-types/epaper';

/**
 * Typed wrappers around the public ePaper endpoints (API reference §3).
 * These return plain data; errors are already normalized by the client
 * interceptor into `ApiError`.
 */
export const epaperApi = {
  /** §3.1 — all editions (metadata only). */
  async getEditions(): Promise<EditionSummary[]> {
    const { data } = await apiClient.get<{ editions: EditionSummary[] }>(
      '/editions',
    );
    return data.editions ?? [];
  },

  /** §3.2 — latest published edition, full content. */
  async getLatest(): Promise<EditionDetail> {
    const { data } = await apiClient.get<EditionDetail>('/latest');
    return data;
  },

  /** §3.3 — edition by date (+ optional language). */
  async getEditionByDate(
    date: string,
    lang?: LanguageName,
  ): Promise<EditionDetail> {
    const { data } = await apiClient.get<EditionDetail>(`/edition/${date}`, {
      params: lang ? { lang } : undefined,
    });
    return data;
  },

  /** §3.4 — languages available for a date. */
  async getLanguagesForDate(date: string): Promise<LanguageOption[]> {
    const { data } = await apiClient.get<{ editions: LanguageOption[] }>(
      `/editions-by-date/${date}`,
    );
    return data.editions ?? [];
  },

  /** §3.5 — single article detail. */
  async getArticle(articleId: string): Promise<ArticleDetail> {
    const { data } = await apiClient.get<ArticleDetail>(`/article/${articleId}`);
    return data;
  },

  /** §3.6 — record a view (fire-and-forget; never blocks the UI). */
  async recordView(date: string, lang?: LanguageName): Promise<void> {
    try {
      await apiClient.post(`/edition/${date}/view`, null, {
        params: lang ? { lang } : undefined,
      });
    } catch {
      // analytics is best-effort — swallow errors
    }
  },

  /** §3.7 — get view count without incrementing. */
  async getViews(date: string, lang?: LanguageName): Promise<ViewCount> {
    const { data } = await apiClient.get<ViewCount>(`/edition/${date}/views`, {
      params: lang ? { lang } : undefined,
    });
    return data;
  },

  /** §3.8 — translate article text. */
  async translate(text: string, targetLang: string): Promise<string> {
    const { data } = await apiClient.post<{ translated_text: string }>(
      '/translate',
      { text, target_lang: targetLang },
    );
    return data.translated_text;
  },

  /** §3.9 — summarize article text into key points. */
  async summarize(text: string): Promise<string[]> {
    const { data } = await apiClient.post<{ summary: string[] }>('/summarize', {
      text,
    });
    return data.summary ?? [];
  },

  /** §3.11 — available TTS voices. */
  async getTtsVoices(): Promise<TtsVoice[]> {
    const { data } = await apiClient.get<{ voices: TtsVoice[] }>('/tts/voices');
    return data.voices ?? [];
  },

  /**
   * §3.10 — build the TTS request. Returns the URL + body so the audio layer
   * (react-native-track-player) can stream the MP3 directly. `text` max 5000.
   */
  ttsRequest(text: string, voice?: string, rate?: string, pitch?: string) {
    return {
      url: `${apiClient.defaults.baseURL}/tts`,
      method: 'POST' as const,
      body: { text: text.slice(0, 5000), voice, rate, pitch },
    };
  },
};
