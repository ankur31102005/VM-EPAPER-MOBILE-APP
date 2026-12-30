import { useQuery } from '@tanstack/react-query';
import { newsApi } from '@services/api/newsApi';
import type { NewsArticle } from '@app-types/news';
import type { ApiError } from '@app-types/epaper';

/** Latest news for a category (GET /api/news). */
export const useNews = (category: string) =>
  useQuery<NewsArticle[], ApiError>({
    queryKey: ['news', category],
    queryFn: () => newsApi.getNews(category),
    staleTime: 5 * 60 * 1000,
  });
