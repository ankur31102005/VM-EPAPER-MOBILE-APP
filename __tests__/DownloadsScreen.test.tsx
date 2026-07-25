import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { DownloadsScreen } from '@screens/Downloads/DownloadsScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { downloadManager } from '@services/storage/downloadManager';
import { storage } from '@services/storage/storage';
import { STORAGE_KEYS } from '@constants/config';
import type { EditionDetail } from '@app-types/epaper';

const metrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 24, left: 0, right: 0, bottom: 0 },
};

const edition: EditionDetail = {
  date: '2026-07-24',
  language: 'Hindi',
  name: 'Vidyarthi Mitra ePaper',
  masthead_image_url: '',
  pages: [{ page_number: 1, page_image_url: 'https://x/1.jpg', blocks: [] }],
};

const Stack = createNativeStackNavigator();

const renderScreen = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Downloads" component={DownloadsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('DownloadsScreen', () => {
  beforeEach(() => storage.delete(STORAGE_KEYS.downloads));

  it('shows an empty state when nothing is downloaded', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('No downloads yet')).toBeTruthy());
  });

  it('lists a downloaded edition', async () => {
    await downloadManager.download(edition);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('24 July 2026')).toBeTruthy());
  });
});
