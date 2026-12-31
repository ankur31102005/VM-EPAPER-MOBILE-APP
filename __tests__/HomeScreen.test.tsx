import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '@screens/Home/HomeScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { epaperApi } from '@services/api/epaperApi';
import type { EditionDetail, EditionSummary } from '@app-types/epaper';

const latest: EditionDetail = {
  date: '2026-07-24',
  name: 'Vidyarthi Mitra ePaper',
  language: 'Hindi',
  masthead_image_url: 'https://x/mast.png',
  pages: [
    { page_number: 1, page_image_url: 'https://x/p1.jpg', blocks: [] },
    { page_number: 2, page_image_url: 'https://x/p2.jpg', blocks: [] },
  ],
};

const editions: EditionSummary[] = [
  {
    date: '2026-07-24', language: 'Hindi', name: 'VM', published: true,
    masthead_image_url: 'https://x/m.png', total_pages: 8, preview_image_url: 'https://x/pv.jpg',
  },
  {
    date: '2026-07-23', language: 'Marathi', name: 'VM', published: true,
    masthead_image_url: 'https://x/m.png', total_pages: 6, preview_image_url: 'https://x/pv2.jpg',
  },
];

const Stack = createNativeStackNavigator();

const renderHome = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <LanguageProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </LanguageProvider>
        </ThemeProvider>
    </QueryClientProvider>,
  );
};

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.spyOn(epaperApi, 'getLatest').mockResolvedValue(latest);
    jest.spyOn(epaperApi, 'getEditions').mockResolvedValue(editions);
  });
  afterEach(() => jest.restoreAllMocks());

  it('renders the sections and today edition once loaded', async () => {
    const { getByText, getAllByText, getByRole, getAllByRole } = renderHome();
    expect(getAllByText("Today's ePaper").length).toBeGreaterThan(0);
    expect(getByText('Choose Language')).toBeTruthy();
    expect(getByText('Recent Editions')).toBeTruthy();

    await waitFor(() => expect(getByText('Read Now')).toBeTruthy());
    expect(getByRole('button', { name: /Today's ePaper.*Read Now/ })).toBeTruthy();
    expect(getAllByRole('header')[0].props.children).toBe("Today's ePaper");
    expect(getAllByText(/pages/).length).toBeGreaterThan(0);
  });

  it('shows a retry action when the latest edition fails', async () => {
    jest.spyOn(epaperApi, 'getLatest').mockRejectedValue({
      isNetwork: true,
      message: 'No internet connection.',
    });
    const { getByText } = renderHome();
    await waitFor(() => expect(getByText('Retry')).toBeTruthy());
  });

  it('renders language options', async () => {
    const { getAllByText } = renderHome();
    // Language names also appear as edition badges, so there can be several.
    await waitFor(() => {
      expect(getAllByText('हिंदी').length).toBeGreaterThan(0);
      expect(getAllByText('मराठी').length).toBeGreaterThan(0);
      expect(getAllByText('English').length).toBeGreaterThan(0);
    });
  });
});
