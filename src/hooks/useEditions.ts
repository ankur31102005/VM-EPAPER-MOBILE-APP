import { useQuery } from '@tanstack/react-query';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import type { EditionSummary, ApiError, LanguageName } from '@app-types/epaper';

/**
 * All editions (metadata only). Sorted newest-first and optionally filtered
 * by language — used by the Home rail and (later) the Edition List screen.
 */
export const useEditions = (language?: LanguageName) =>
  useQuery<EditionSummary[], ApiError, EditionSummary[]>({
    queryKey: queryKeys.editions,
    queryFn: epaperApi.getEditions,
    select: data => {
      const sorted = [...data].sort((a, b) => (a.date < b.date ? 1 : -1));
      return language ? sorted.filter(e => e.language === language) : sorted;
    },
  });
