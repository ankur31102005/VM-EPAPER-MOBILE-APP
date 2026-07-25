import { useCallback, useState } from 'react';
import { downloadManager } from '@services/storage/downloadManager';
import type { EditionDetail, LanguageName } from '@app-types/epaper';
import type { DownloadedEdition, DownloadStatus } from '@app-types/reader';

/**
 * Manages the offline-download lifecycle for one edition:
 * status, progress, the cached copy, and download/remove actions.
 */
export const useEditionDownload = (date: string, language: LanguageName) => {
  const [local, setLocal] = useState<DownloadedEdition | undefined>(() =>
    downloadManager.get(date, language),
  );
  const [status, setStatus] = useState<DownloadStatus>(() =>
    downloadManager.isDownloaded(date, language) ? 'downloaded' : 'idle',
  );
  const [progress, setProgress] = useState(0);

  const download = useCallback(async (edition: EditionDetail) => {
    setStatus('downloading');
    setProgress(0);
    try {
      const meta = await downloadManager.download(edition, setProgress);
      setLocal(meta);
      setStatus('downloaded');
    } catch {
      setStatus('error');
    }
  }, []);

  const remove = useCallback(async () => {
    await downloadManager.remove(date, language);
    setLocal(undefined);
    setStatus('idle');
    setProgress(0);
  }, [date, language]);

  return { status, progress, local, download, remove };
};
