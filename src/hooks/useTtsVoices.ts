import { useQuery } from '@tanstack/react-query';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import type { TtsVoice, ApiError } from '@app-types/epaper';

/** Available TTS voices (API §3.11). Rarely changes, so cache indefinitely. */
export const useTtsVoices = (enabled = true) =>
  useQuery<TtsVoice[], ApiError>({
    queryKey: queryKeys.ttsVoices,
    queryFn: epaperApi.getTtsVoices,
    staleTime: Infinity,
    enabled,
  });
