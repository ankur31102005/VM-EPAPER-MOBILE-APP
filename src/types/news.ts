/** A latest-news article from GET /api/news. */
export interface NewsArticle {
  title: string;
  link: string;
  date: string;
  desc: string;
  source: string;
  category: string;
  image?: string;
}

export const NEWS_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'latest', label: 'Latest' },
  { key: 'entrance', label: 'Entrance' },
  { key: 'results', label: 'Results' },
  { key: 'admissions', label: 'Admissions' },
  { key: 'govtjobs', label: 'Govt Jobs' },
  { key: 'scholarship', label: 'Scholarship' },
] as const;
