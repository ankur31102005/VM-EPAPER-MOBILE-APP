import React from 'react';
import TrackPlayer from 'react-native-track-player';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ArticleScreen } from '@screens/Article/ArticleScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { epaperApi } from '@services/api/epaperApi';
import type { ArticleDetail } from '@app-types/epaper';

const article: ArticleDetail = {
  id: 'a1',
  article_id: 'a1',
  title: 'Big Headline',
  headline: 'Big Headline',
  slug: 'big-headline',
  content: 'This is the original article body text.',
  body_html: '<p>...</p>',
  author: 'VM Desk',
  category: 'News',
  image_url: '',
  gallery: [],
  publish_date: '2026-07-24',
  edition_name: 'Vidyarthi Mitra ePaper',
  page_number: 1,
  related_articles: [],
};

const metrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 24, left: 0, right: 0, bottom: 0 },
};

const route = { key: 'a', name: 'Article', params: { articleId: 'a1' } } as any;

const renderArticle = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>
        <ThemeProvider>
        <LanguageProvider>
          <ArticleScreen navigation={{ goBack: jest.fn(), navigate: jest.fn() } as any} route={route} />
        </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

describe('ArticleScreen', () => {
  beforeEach(() => {
    jest.spyOn(epaperApi, 'getArticle').mockResolvedValue(article);
    jest.spyOn(epaperApi, 'getTtsVoices').mockResolvedValue([]);
    jest.spyOn(epaperApi, 'translate').mockResolvedValue('Translated body text.');
    jest.spyOn(epaperApi, 'summarize').mockResolvedValue(['Point A.', 'Point B.']);
  });
  afterEach(() => jest.restoreAllMocks());

  it('renders the article', async () => {
    const { getByText } = renderArticle();
    await waitFor(() => expect(getByText('Big Headline')).toBeTruthy());
    expect(getByText('This is the original article body text.')).toBeTruthy();
  });

  it('translates the body (API §3.8)', async () => {
    const { getByText, getByLabelText } = renderArticle();
    await waitFor(() => expect(getByText('Big Headline')).toBeTruthy());

    fireEvent.press(getByLabelText('Translate article'));
    await waitFor(() => expect(getByText('Translate to')).toBeTruthy());
    fireEvent.press(getByText('English'));

    await waitFor(() => expect(getByText('Translated body text.')).toBeTruthy());
    expect(epaperApi.translate).toHaveBeenCalledWith(
      'This is the original article body text.',
      'en',
    );
  });

  it('summarizes into key points (API §3.9)', async () => {
    const { getByText, getByLabelText } = renderArticle();
    await waitFor(() => expect(getByText('Big Headline')).toBeTruthy());

    fireEvent.press(getByLabelText('Summarize article'));
    await waitFor(() => expect(getByText('Point A.')).toBeTruthy());
    expect(getByText('Point B.')).toBeTruthy();
  });

  it('plays Text-to-Speech (API §3.10)', async () => {
    const { getByText, getByLabelText } = renderArticle();
    await waitFor(() => expect(getByText('Big Headline')).toBeTruthy());

    fireEvent.press(getByLabelText('Listen to article'));
    await waitFor(() => expect(getByText('English')).toBeTruthy());
    fireEvent.press(getByText('English'));
    await waitFor(() => expect(TrackPlayer.play).toHaveBeenCalled());
  });
});
