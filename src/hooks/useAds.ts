import { useQuery } from '@tanstack/react-query';
import { adsApi } from '@services/api/adsApi';
import type { Ad, AdPosition } from '@app-types/ads';

/**
 * The single highest-priority ad for a slot (or null). One request per slot,
 * briefly cached (~60s per the doc). Fails quietly — no ad → null, no error UI.
 */
export const useAd = (position: AdPosition) =>
  useQuery<Ad | null>({
    queryKey: ['ad', position],
    queryFn: async () => {
      const ads = await adsApi.getAds(position, 1);
      return ads[0] ?? null;
    },
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: true,
  });
