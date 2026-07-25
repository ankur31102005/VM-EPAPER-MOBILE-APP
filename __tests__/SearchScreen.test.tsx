import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SearchScreen } from '@screens/Search/SearchScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { epaperApi } from '@services/api/epaperApi';
import type { EditionSummary, EditionDetail } from '@app-types/epaper';

const editions: EditionSummary[] = [
  { date: '2026-07-24', language: 'Hindi', name: 'VM', published: true, masthead_image_url: '', total_pages: 4, preview_image_url: '' },
];

const detail: EditionDetail = {
  date: '2026-07-24',
  language: 'Hindi',
  name: 'VM',
  masthead_image_url: '',
  pages: [
    {
      page_number: 3,
      page_image_url: '',
      blocks: [
        { article_id: 'a1', title: 'Budget 2026 highlights', content: 'The budget focuses on education and jobs.', category: 'Economy' },
      ],
    },
  ],
};

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const Stack = createNativeStackNavigator();

const renderSearch = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Search" component={SearchScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

describe('SearchScreen', () => {
  beforeEach(() => {
    jest.spyOn(epaperApi, 'getEditions').mockResolvedValue(editions);
    jest.spyOn(epaperApi, 'getEditionByDate').mockResolvedValue(detail);
  });
  afterEach(() => jest.restoreAllMocks());

  it('shows the initial prompt', async () => {
    const { getByText } = renderSearch();
    await waitFor(() => expect(getByText('Search the ePaper')).toBeTruthy());
  });

  it('returns matching articles for a query', async () => {
    const { getByPlaceholderText, getByText } = renderSearch();
    fireEvent.changeText(getByPlaceholderText('Search headlines and articles…'), 'budget');
    await waitFor(
      () => expect(getByText('Budget 2026 highlights')).toBeTruthy(),
      { timeout: 3000 },
    );
  });

  it('shows no-match state for an unmatched query', async () => {
    const { getByPlaceholderText, getByText } = renderSearch();
    fireEvent.changeText(getByPlaceholderText('Search headlines and articles…'), 'zzzznomatch');
    await waitFor(() => expect(getByText('No matches')).toBeTruthy(), { timeout: 3000 });
  });
});
