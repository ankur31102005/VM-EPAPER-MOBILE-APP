import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useEditions } from '@hooks/useEditions';
import { epaperApi } from '@services/api/epaperApi';
import { queryKeys } from '@services/api/queryClient';
import type { LanguageName } from '@app-types/epaper';

export interface SearchDoc {
  date: string;
  language: LanguageName;
  page_number: number;
  article_id: string;
  title: string;
  content: string;
  category: string;
}

const SEARCH_LIMIT = 20; // most-recent editions to index

/**
 * Builds an in-memory index of article blocks across the most recent editions.
 * Edition details are fetched (and cached) only while `active`, so opening the
 * Search screen costs nothing until the user actually searches.
 */
export const useSearchIndex = (active: boolean) => {
  const editions = useEditions();
  const recent = (editions.data ?? []).slice(0, SEARCH_LIMIT);

  const results = useQueries({
    queries: recent.map(e => ({
      queryKey: queryKeys.editionByDate(e.date, e.language),
      queryFn: () => epaperApi.getEditionByDate(e.date, e.language),
      enabled: active,
      staleTime: 5 * 60 * 1000,
    })),
  });

  const index = useMemo<SearchDoc[]>(() => {
    const docs: SearchDoc[] = [];
    for (const r of results) {
      const ed = r.data;
      if (!ed) continue;
      for (const page of ed.pages) {
        for (const block of page.blocks) {
          docs.push({
            date: ed.date,
            language: ed.language,
            page_number: page.page_number,
            article_id: String(block.article_id),
            title: block.headline || block.title || '',
            content: block.content || block.body_text || '',
            category: block.category ?? '',
          });
        }
      }
    }
    return docs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.map(r => r.dataUpdatedAt).join(',')]);

  return {
    index,
    editionCount: recent.length,
    loading: active && results.some(r => r.isLoading),
  };
};
