import axios from 'axios';
import { normalizeError } from './client';
import type { NewsArticle } from '@app-types/news';

/**
 * Latest-news API. Note: this lives at /api/news (NOT /api/epaper), so it uses
 * its own absolute URL rather than the epaper client's base URL.
 */
const NEWS_URL = 'https://vidyarthimitra.org/api/news';

export const newsApi = {
  async getNews(
    category = 'all',
    limit = 50,
    freshHours = 24,
  ): Promise<NewsArticle[]> {
    try {
      const { data } = await axios.get<{ articles: NewsArticle[] }>(NEWS_URL, {
        params: { category, limit, fresh_hours: freshHours },
        timeout: 15000,
        headers: { Accept: 'application/json' },
      });
      return data?.articles ?? [];
    } catch (err) {
      throw normalizeError(err);
    }
  },
};
