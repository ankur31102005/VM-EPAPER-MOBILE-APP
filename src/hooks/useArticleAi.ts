import { useMutation } from '@tanstack/react-query';
import { epaperApi } from '@services/api/epaperApi';
import type { ApiError } from '@app-types/epaper';

/** Translate article text to a target language (API §3.8). */
export const useTranslate = () =>
  useMutation<string, ApiError, { text: string; targetLang: string }>({
    mutationFn: ({ text, targetLang }) => epaperApi.translate(text, targetLang),
  });

/** Summarize article text into key points (API §3.9). */
export const useSummarize = () =>
  useMutation<string[], ApiError, string>({
    mutationFn: (text: string) => epaperApi.summarize(text),
  });
