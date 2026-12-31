import React from 'react';
import { Share } from 'react-native';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ReaderScreen } from '@screens/Reader/ReaderScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { epaperApi } from '@services/api/epaperApi';
import type { EditionDetail } from '@app-types/epaper';

const edition: EditionDetail = {
  date: '2026-07-24',
  name: 'Vidyarthi Mitra ePaper',
  language: 'Hindi',
  masthead_image_url: 'https://x/m.png',
  pages: [
    { page_number: 1, page_image_url: 'https://x/p1.jpg', blocks: [] },
    { page_number: 2, page_image_url: 'https://x/p2.jpg', blocks: [] },
  ],
};

const metrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 24, left: 0, right: 0, bottom: 0 },
};

const route = {
  key: 'r',
  name: 'Reader',
  params: { date: '2026-07-24', language: 'Hindi' },
} as any;

const renderReader = (navigation: any) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>
        <ThemeProvider>
        <LanguageProvider>
          <ReaderScreen navigation={navigation} route={route} />
        </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

describe('ReaderScreen', () => {
  let recordView: jest.SpyInstance;
  beforeEach(() => {
    jest.spyOn(epaperApi, 'getEditionByDate').mockResolvedValue(edition);
    recordView = jest.spyOn(epaperApi, 'recordView').mockResolvedValue();
  });
  afterEach(() => jest.restoreAllMocks());

  it('loads the edition and shows the page counter', async () => {
    const { getByText } = renderReader({ goBack: jest.fn() });
    await waitFor(() => expect(getByText('1 / 2')).toBeTruthy());
  });

  it('records a view once the edition loads (API §3.6)', async () => {
    renderReader({ goBack: jest.fn() });
    await waitFor(() =>
      expect(recordView).toHaveBeenCalledWith('2026-07-24', 'Hindi'),
    );
  });

  it('shows a retry path on error', async () => {
    jest.spyOn(epaperApi, 'getEditionByDate').mockRejectedValue({
      isNetwork: true,
      message: 'No internet connection.',
    });
    const { getByText } = renderReader({ goBack: jest.fn() });
    await waitFor(() => expect(getByText('Go back')).toBeTruthy());
  });

  it('opens thumbnails and jumps to a selected page', async () => {
    const { getByText, getByLabelText } = renderReader({ goBack: jest.fn() });
    await waitFor(() => expect(getByText('1 / 2')).toBeTruthy());

    fireEvent.press(getByLabelText('Open page thumbnails'));
    await waitFor(() => expect(getByText('All Pages (2)')).toBeTruthy());

    fireEvent.press(getByText('2')); // page 2 thumbnail
    await waitFor(() => expect(getByText('2 / 2')).toBeTruthy());
  });

  it('shares the current page', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as never);
    const { getByText, getByLabelText } = renderReader({ goBack: jest.fn() });
    await waitFor(() => expect(getByText('1 / 2')).toBeTruthy());

    fireEvent.press(getByLabelText('Share page'));
    expect(share).toHaveBeenCalled();
  });

  it('toggles between horizontal and vertical scroll modes', async () => {
    const { getByText, getByLabelText } = renderReader({ goBack: jest.fn() });
    await waitFor(() => expect(getByText('1 / 2')).toBeTruthy());

    // Icon mock renders its name as text: horizontal shows "swap-vertical".
    expect(getByText('swap-vertical')).toBeTruthy();
    fireEvent.press(getByLabelText('Toggle scroll direction'));
    await waitFor(() => expect(getByText('swap-horizontal')).toBeTruthy());
  });
});
