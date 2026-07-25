import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';

import { SplashScreen } from '@screens/Splash/SplashScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { queryClient } from '@services/api/queryClient';
import { epaperApi } from '@services/api/epaperApi';
import { prefs } from '@services/storage/storage';
import { ROUTES } from '@constants/routes';

jest.spyOn(epaperApi, 'getLatest').mockResolvedValue({
  date: '2026-07-24',
  name: 'Vidyarthi Mitra ePaper',
  language: 'Hindi',
  masthead_image_url: '',
  pages: [],
});

const makeNavigation = () =>
  ({ replace: jest.fn() } as any);

const renderSplash = (navigation: any) =>
  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SplashScreen navigation={navigation} route={{ key: 'k', name: 'Splash' } as any} />
      </ThemeProvider>
    </QueryClientProvider>,
  );

describe('SplashScreen', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('renders the app name and brand', () => {
    const { getByText } = renderSplash(makeNavigation());
    expect(getByText('ePaper')).toBeTruthy();
  });

  it('routes first-time users to Language Selection', async () => {
    jest.spyOn(prefs, 'isOnboarded').mockReturnValue(false);
    jest.spyOn(prefs, 'getLanguage').mockReturnValue(undefined);
    const navigation = makeNavigation();

    renderSplash(navigation);
    await jest.advanceTimersByTimeAsync(2000);

    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith(ROUTES.LanguageSelection),
    );
  });

  it('routes returning users straight to Main', async () => {
    jest.spyOn(prefs, 'isOnboarded').mockReturnValue(true);
    jest.spyOn(prefs, 'getLanguage').mockReturnValue('Hindi');
    const navigation = makeNavigation();

    renderSplash(navigation);
    await jest.advanceTimersByTimeAsync(2000);

    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith(ROUTES.Main),
    );
  });
});
