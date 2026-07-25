import { useSyncExternalStore, useCallback } from 'react';
import { bookmarkManager } from '@services/storage/bookmarkManager';
import type { Bookmark } from '@app-types/bookmarks';

/** Reactive access to local bookmarks (updates across all screens instantly). */
export const useBookmarks = () => {
  const bookmarks = useSyncExternalStore(
    bookmarkManager.subscribe,
    bookmarkManager.getSnapshot,
  );

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some(b => b.id === id),
    [bookmarks],
  );

  const toggle = useCallback((bookmark: Bookmark) => bookmarkManager.toggle(bookmark), []);
  const remove = useCallback((id: string) => bookmarkManager.remove(id), []);

  return { bookmarks, isBookmarked, toggle, remove };
};
