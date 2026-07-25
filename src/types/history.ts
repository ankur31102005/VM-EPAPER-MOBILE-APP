import type { LanguageName } from '@app-types/epaper';

/** A recently-opened edition, for the Profile "recent reading" list. */
export interface HistoryItem {
  date: string;
  language: LanguageName;
  name: string;
  previewUrl?: string;
  openedAt: number;
}
