/**
 * TypeScript models mirroring the Vidyarthi Mitra ePaper public API.
 * See API reference §3.
 */

export type LanguageName = 'Hindi' | 'Marathi' | 'English';

/** §3.1 — item in GET /editions (metadata only). */
export interface EditionSummary {
  date: string; // YYYY-MM-DD
  language: LanguageName;
  name: string;
  published: boolean;
  masthead_image_url: string;
  total_pages: number;
  preview_image_url: string;
}

/** A single article block inside a page (§3.2). */
export interface ArticleBlock {
  article_id: string | number;
  title: string;
  content: string;
  category: string;
  image_url?: string;
  // Rich fields returned by /latest & /edition (used for tappable hotspots).
  headline?: string;
  body_html?: string;
  body_text?: string;
  type?: string;
  /** Bounding box in the page image's natural pixel space. */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  /** Some blocks are "continued on page N" jump hotspots. */
  goto_page?: number;
}

/** A single page of an edition. */
export interface EditionPage {
  page_number: number;
  page_image_url: string;
  blocks: ArticleBlock[];
}

export interface NavLink {
  label: string;
  url: string;
}

/** §3.2 / §3.3 — full edition with pages. */
export interface EditionDetail {
  date: string;
  name: string;
  language: LanguageName;
  masthead_image_url: string;
  footer_links?: NavLink[];
  header_items?: NavLink[];
  published?: boolean;
  pages: EditionPage[];
}

/** §3.4 — languages available for a date. */
export interface LanguageOption {
  language: LanguageName;
  name: string;
}

/** §3.5 — full article detail. */
export interface ArticleDetail {
  id: string;
  article_id: string;
  title: string;
  headline: string;
  slug: string;
  content: string;
  body_html: string;
  author: string;
  category: string;
  image_url?: string;
  gallery: string[];
  publish_date: string;
  edition_name: string;
  page_number: number;
  related_articles: { id: string; title: string }[];
}

/** §3.6 / §3.7 — view analytics. */
export interface ViewCount {
  date: string;
  language: LanguageName;
  views: number;
}

/** §3.11 — a TTS voice option. */
export interface TtsVoice {
  id: string;
  name: string;
  lang: string;
  gender: 'male' | 'female';
  style: string;
}

/** Normalized API error surfaced to the UI layer. */
export interface ApiError {
  message: string;
  status?: number;
  isNetwork: boolean;
}
