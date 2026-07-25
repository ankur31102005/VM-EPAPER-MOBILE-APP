import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { EditionListScreen } from '@screens/EditionList/EditionListScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { epaperApi } from '@services/api/epaperApi';
import type { EditionSummary } from '@app-types/epaper';

const editions: EditionSummary[] = [
  { date: '2026-07-24', language: 'Hindi', name: 'VM', published: true, masthead_image_url: '', total_pages: 8, preview_image_url: 'https://x/1.jpg' },
  { date: '2026-07-23', language: 'Marathi', name: 'VM', published: true, masthead_image_url: '', total_pages: 6, preview_image_url: 'https://x/2.jpg' },
  { date: '2026-07-22', language: 'English', name: 'VM', published: true, masthead_image_url: '', total_pages: 4, preview_image_url: 'https://x/3.jpg' },
];

const metrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 24, left: 0, right: 0, bottom: 0 },
};

const Stack = createNativeStackNavigator();

const renderScreen = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="EditionList" component={EditionListScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

describe('EditionListScreen', () => {
  beforeEach(() => jest.spyOn(epaperApi, 'getEditions').mockResolvedValue(editions));
  afterEach(() => jest.restoreAllMocks());

  it('lists all editions newest-first', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('24 Jul')).toBeTruthy());
    expect(getByText('23 Jul')).toBeTruthy();
    expect(getByText('22 Jul')).toBeTruthy();
  });

  it('filters by language', async () => {
    const { getByText, queryByText } = renderScreen();
    await waitFor(() => expect(getByText('24 Jul')).toBeTruthy());

    fireEvent.press(getByText('Hindi')); // chip
    await waitFor(() => expect(queryByText('23 Jul')).toBeNull());
    expect(getByText('24 Jul')).toBeTruthy();
    expect(queryByText('22 Jul')).toBeNull();
  });
});
