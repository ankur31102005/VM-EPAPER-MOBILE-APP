import { bookmarkManager } from '@services/storage/bookmarkManager';
import type { ArticleBookmark } from '@app-types/bookmarks';

const bm: ArticleBookmark = {
  type: 'article',
  id: 'a1',
  title: 'Test article',
  date: '2026-07-24',
  page_number: 1,
  savedAt: 1000,
};

describe('bookmarkManager', () => {
  beforeEach(() => {
    bookmarkManager.list().slice().forEach(b => bookmarkManager.remove(b.id));
  });

  it('adds, detects, and lists bookmarks', () => {
    expect(bookmarkManager.has('a1')).toBe(false);
    bookmarkManager.add(bm);
    expect(bookmarkManager.has('a1')).toBe(true);
    expect(bookmarkManager.list()).toHaveLength(1);
  });

  it('toggles a bookmark on and off', () => {
    expect(bookmarkManager.toggle(bm)).toBe(true); // added
    expect(bookmarkManager.has('a1')).toBe(true);
    expect(bookmarkManager.toggle(bm)).toBe(false); // removed
    expect(bookmarkManager.has('a1')).toBe(false);
  });

  it('notifies subscribers on change', () => {
    const listener = jest.fn();
    const unsub = bookmarkManager.subscribe(listener);
    bookmarkManager.add(bm);
    expect(listener).toHaveBeenCalled();
    unsub();
  });

  it('keeps a stable snapshot reference until a write', () => {
    const before = bookmarkManager.getSnapshot();
    expect(bookmarkManager.getSnapshot()).toBe(before); // same ref
    bookmarkManager.add(bm);
    expect(bookmarkManager.getSnapshot()).not.toBe(before); // new ref
  });
});
