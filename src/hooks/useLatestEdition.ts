import { useQuery } from '@tanstack/react-query';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import type { EditionDetail, ApiError } from '@app-types/epaper';

/** Today's / latest published edition (full content). Cached from Splash prefetch. */
export const useLatestEdition = () =>
  useQuery<EditionDetail, ApiError>({
    queryKey: queryKeys.latest,
    queryFn: epaperApi.getLatest,
  });
