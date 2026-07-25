import { notificationManager } from '@services/storage/notificationManager';
import type { AppNotification } from '@app-types/notifications';

const make = (id: string, read = false): AppNotification => ({
  id,
  title: 'New edition',
  body: 'Today’s paper is out',
  receivedAt: Number(id),
  read,
});

describe('notificationManager', () => {
  beforeEach(() => notificationManager.clear());

  it('adds notifications newest-first and counts unread', () => {
    notificationManager.add(make('100'));
    notificationManager.add(make('200'));
    expect(notificationManager.list()).toHaveLength(2);
    expect(notificationManager.list()[0].id).toBe('200');
    expect(notificationManager.unreadCount()).toBe(2);
  });

  it('de-dupes by id', () => {
    notificationManager.add(make('100'));
    notificationManager.add(make('100'));
    expect(notificationManager.list()).toHaveLength(1);
  });

  it('marks read (single and all) and removes', () => {
    notificationManager.add(make('100'));
    notificationManager.add(make('200'));
    notificationManager.markRead('100');
    expect(notificationManager.unreadCount()).toBe(1);
    notificationManager.markAllRead();
    expect(notificationManager.unreadCount()).toBe(0);
    notificationManager.remove('100');
    expect(notificationManager.list()).toHaveLength(1);
  });
});
