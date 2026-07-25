import { historyManager } from '@services/storage/historyManager';
import type { HistoryItem } from '@app-types/history';

const item = (date: string): HistoryItem => ({
  date,
  language: 'Hindi',
  name: 'VM',
  openedAt: Date.parse(`${date}T00:00:00Z`),
});

describe('historyManager', () => {
  beforeEach(() => historyManager.clear());

  it('records reading sessions newest-first', () => {
    historyManager.add(item('2026-07-22'));
    historyManager.add(item('2026-07-24'));
    const list = historyManager.list();
    expect(list).toHaveLength(2);
    expect(list[0].date).toBe('2026-07-24');
  });

  it('de-duplicates the same edition and bumps it to front', () => {
    historyManager.add(item('2026-07-22'));
    historyManager.add(item('2026-07-24'));
    historyManager.add(item('2026-07-22')); // re-open older one
    const list = historyManager.list();
    expect(list).toHaveLength(2);
    expect(list[0].date).toBe('2026-07-22');
  });

  it('clears history', () => {
    historyManager.add(item('2026-07-24'));
    historyManager.clear();
    expect(historyManager.list()).toHaveLength(0);
  });
});
