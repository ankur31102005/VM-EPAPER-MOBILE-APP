import { storage } from './storage';
import { STORAGE_KEYS } from '@constants/config';
import type { HistoryItem } from '@app-types/history';

/** Reading history store (reactive, MMKV-backed). Keeps the most recent 30. */

const MAX = 30;
type Listener = () => void;
const listeners = new Set<Listener>();

const readFromDisk = (): HistoryItem[] => {
  const raw = storage.getString(STORAGE_KEYS.readingHistory);
  try {
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
};

let cache: HistoryItem[] = readFromDisk().sort((a, b) => b.openedAt - a.openedAt);

const commit = (next: HistoryItem[]) => {
  cache = next.slice(0, MAX);
  storage.set(STORAGE_KEYS.readingHistory, JSON.stringify(cache));
  listeners.forEach(l => l());
};

const keyOf = (i: Pick<HistoryItem, 'date' | 'language'>) => `${i.date}__${i.language}`;

export const historyManager = {
  getSnapshot: (): HistoryItem[] => cache,
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  list: (): HistoryItem[] => cache,

  /** Record (or bump to front) a reading session. */
  add: (item: HistoryItem): void => {
    const withoutDupe = cache.filter(i => keyOf(i) !== keyOf(item));
    commit([item, ...withoutDupe]);
  },

  clear: (): void => commit([]),
};
