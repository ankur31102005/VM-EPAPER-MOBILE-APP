import type { LanguageName } from '@app-types/epaper';

/** A saved article (opened from the Article screen). */
export interface ArticleBookmark {
  type: 'article';
  id: string; // article_id
  title: string;
  category?: string;
  date: string;
  language?: LanguageName;
  page_number: number;
  savedAt: number;
}

/** A saved page (opened from the Reader). */
export interface PageBookmark {
  type: 'page';
  id: string; // `${date}__${language}__p${page}`
  date: string;
  language: LanguageName;
  page_number: number;
  previewUrl?: string;
  savedAt: number;
}

export type Bookmark = ArticleBookmark | PageBookmark;
