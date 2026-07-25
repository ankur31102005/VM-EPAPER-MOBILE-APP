import type { LanguageName, ArticleBlock } from '@app-types/epaper';

/** A page as the reader consumes it — `uri` may be remote or a local file://. */
export interface ReaderPage {
  page_number: number;
  uri: string;
  /** Tappable article hotspots (present for online editions). */
  blocks?: ArticleBlock[];
}

/** One page cached to disk for offline reading. */
export interface DownloadedPage {
  page_number: number;
  localPath: string; // file:// URI
}

/** Registry entry for a fully downloaded edition. */
export interface DownloadedEdition {
  date: string;
  language: LanguageName;
  name: string;
  totalPages: number;
  pages: DownloadedPage[];
  downloadedAt: number;
}

export type DownloadStatus = 'idle' | 'downloading' | 'downloaded' | 'error';
