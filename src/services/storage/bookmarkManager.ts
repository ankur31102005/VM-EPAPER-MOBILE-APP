import { storage } from './storage';
import { STORAGE_KEYS } from '@constants/config';
import type { Bookmark } from '@app-types/bookmarks';

/**
 * Local bookmarks store with a small pub/sub layer so React components can
 * subscribe via useSyncExternalStore. `cache` is a stable snapshot reference
 * that only changes on writes (required for useSyncExternalStore).
 */

type Listener = () => void;
const listeners = new Set<Listener>();

const readFromDisk = (): Bookmark[] => {
  const raw = storage.getString(STORAGE_KEYS.bookmarks);
  try {
    return raw ? (JSON.parse(raw) as Bookmark[]) : [];
  } catch {
    return [];
  }
};

let cache: Bookmark[] = readFromDisk().sort((a, b) => b.savedAt - a.savedAt);

const commit = (next: Bookmark[]) => {
  cache = next.sort((a, b) => b.savedAt - a.savedAt);
  storage.set(STORAGE_KEYS.bookmarks, JSON.stringify(cache));
  listeners.forEach(l => l());
};

export const bookmarkManager = {
  getSnapshot: (): Bookmark[] => cache,

  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  list: (): Bookmark[] => cache,

  has: (id: string): boolean => cache.some(b => b.id === id),

  add: (bookmark: Bookmark): void => {
    if (cache.some(b => b.id === bookmark.id)) return;
    commit([...cache, bookmark]);
  },

  remove: (id: string): void => {
    commit(cache.filter(b => b.id !== id));
  },

  /** Toggle and return the new state (true = now bookmarked). */
  toggle: (bookmark: Bookmark): boolean => {
    if (cache.some(b => b.id === bookmark.id)) {
      commit(cache.filter(b => b.id !== bookmark.id));
      return false;
    }
    commit([...cache, bookmark]);
    return true;
  },
};
