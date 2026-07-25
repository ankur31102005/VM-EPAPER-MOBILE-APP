import { storage } from './storage';
import type { AppNotification } from '@app-types/notifications';

/** Reactive on-device notification inbox (MMKV-backed, capped at 100). */

const KEY = 'data.notifications';
const MAX = 100;
type Listener = () => void;
const listeners = new Set<Listener>();

const readFromDisk = (): AppNotification[] => {
  const raw = storage.getString(KEY);
  try {
    return raw ? (JSON.parse(raw) as AppNotification[]) : [];
  } catch {
    return [];
  }
};

let cache: AppNotification[] = readFromDisk().sort((a, b) => b.receivedAt - a.receivedAt);

const commit = (next: AppNotification[]) => {
  cache = next.slice(0, MAX);
  storage.set(KEY, JSON.stringify(cache));
  listeners.forEach(l => l());
};

export const notificationManager = {
  getSnapshot: (): AppNotification[] => cache,
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  list: (): AppNotification[] => cache,
  unreadCount: (): number => cache.filter(n => !n.read).length,

  add: (n: AppNotification): void => {
    if (cache.some(x => x.id === n.id)) return; // de-dupe by messageId
    commit([n, ...cache]);
  },
  markRead: (id: string): void =>
    commit(cache.map(n => (n.id === id ? { ...n, read: true } : n))),
  markAllRead: (): void => commit(cache.map(n => ({ ...n, read: true }))),
  remove: (id: string): void => commit(cache.filter(n => n.id !== id)),
  clear: (): void => commit([]),
};
