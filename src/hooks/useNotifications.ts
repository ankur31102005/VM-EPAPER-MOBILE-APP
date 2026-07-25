import { useSyncExternalStore, useMemo } from 'react';
import { notificationManager } from '@services/storage/notificationManager';

/** Reactive notification inbox + unread count. */
export const useNotifications = () => {
  const notifications = useSyncExternalStore(
    notificationManager.subscribe,
    notificationManager.getSnapshot,
  );

  const unreadCount = useMemo(
    () => notifications.filter(n => !n.read).length,
    [notifications],
  );

  return {
    notifications,
    unreadCount,
    markRead: notificationManager.markRead,
    markAllRead: notificationManager.markAllRead,
    remove: notificationManager.remove,
    clear: notificationManager.clear,
  };
};
