import { useQuery } from '@tanstack/react-query';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import type { ArticleDetail, ApiError } from '@app-types/epaper';

/** Full article detail (API §3.5). */
export const useArticle = (articleId: string) =>
  useQuery<ArticleDetail, ApiError>({
    queryKey: queryKeys.article(articleId),
    queryFn: () => epaperApi.getArticle(articleId),
    enabled: !!articleId,
  });
