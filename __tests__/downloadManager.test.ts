import { downloadManager } from '@services/storage/downloadManager';
import { storage } from '@services/storage/storage';
import { STORAGE_KEYS } from '@constants/config';
import type { EditionDetail } from '@app-types/epaper';

const edition: EditionDetail = {
  date: '2026-07-24',
  language: 'Hindi',
  name: 'Vidyarthi Mitra ePaper',
  masthead_image_url: '',
  pages: [
    { page_number: 1, page_image_url: 'https://x/1.jpg', blocks: [] },
    { page_number: 2, page_image_url: 'https://x/2.jpg', blocks: [] },
  ],
};

describe('downloadManager', () => {
  beforeEach(() => storage.delete(STORAGE_KEYS.downloads));

  it('downloads all pages, reports progress, and registers the edition', async () => {
    const progress: number[] = [];
    const meta = await downloadManager.download(edition, p => progress.push(p));

    expect(meta.totalPages).toBe(2);
    expect(meta.pages).toHaveLength(2);
    expect(meta.pages[0].localPath).toContain('file://');
    expect(progress).toEqual([0.5, 1]);

    expect(downloadManager.isDownloaded('2026-07-24', 'Hindi')).toBe(true);
    expect(downloadManager.list()).toHaveLength(1);
  });

  it('removes a downloaded edition', async () => {
    await downloadManager.download(edition);
    await downloadManager.remove('2026-07-24', 'Hindi');

    expect(downloadManager.isDownloaded('2026-07-24', 'Hindi')).toBe(false);
    expect(downloadManager.list()).toHaveLength(0);
  });
});
