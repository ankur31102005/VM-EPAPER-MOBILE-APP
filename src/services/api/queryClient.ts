import { QueryClient } from '@tanstack/react-query';

/**
 * React Query client with retry + cache defaults tuned for a news app.
 * Editions rarely change once published, so we cache aggressively.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: attempt => Math.min(1000 * 2 ** attempt, 8000),
      staleTime: 60 * 1000, // matches backend 60s cache on /latest & /editions
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

/** Stable query keys — reused across screens/hooks. */
export const queryKeys = {
  editions: ['editions'] as const,
  latest: ['edition', 'latest'] as const,
  editionByDate: (date: string, lang?: string) =>
    ['edition', date, lang ?? 'default'] as const,
  languagesForDate: (date: string) => ['languages', date] as const,
  article: (id: string) => ['article', id] as const,
  ttsVoices: ['tts', 'voices'] as const,
};
