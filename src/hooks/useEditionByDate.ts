import { useQuery } from '@tanstack/react-query';
import { epaperApi } from '@services/api/epaperApi';
import { queryClient, queryKeys } from '@services/api/queryClient';
import type { EditionDetail, ApiError, LanguageName } from '@app-types/epaper';

/**
 * Full edition for a given date + language (API §3.3).
 * Seeds from the `/latest` cache when it happens to be the same edition, so
 * opening today's paper from Home is instant.
 */
export const useEditionByDate = (date: string, language?: LanguageName) =>
  useQuery<EditionDetail, ApiError>({
    queryKey: queryKeys.editionByDate(date, language),
    queryFn: () => epaperApi.getEditionByDate(date, language),
    initialData: () => {
      const latest = queryClient.getQueryData<EditionDetail>(queryKeys.latest);
      if (latest && latest.date === date && latest.language === language) {
        return latest;
      }
      return undefined;
    },
  });
