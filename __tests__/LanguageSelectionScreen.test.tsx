import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LanguageSelectionScreen } from '@screens/LanguageSelection/LanguageSelectionScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { prefs } from '@services/storage/storage';
import { ROUTES } from '@constants/routes';

const metrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 24, left: 0, right: 0, bottom: 0 },
};

const makeNav = () => ({ replace: jest.fn(), goBack: jest.fn() } as any);

const renderScreen = (navigation: any, params?: any) =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <LanguageProvider>
          <LanguageSelectionScreen
            navigation={navigation}
            route={{ key: 'k', name: 'LanguageSelection', params } as any}
          />
        </LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('LanguageSelectionScreen', () => {
  afterEach(() => jest.restoreAllMocks());

  it('renders all three languages', () => {
    const { getByText, getAllByText } = renderScreen(makeNav());
    expect(getByText('हिंदी')).toBeTruthy();
    expect(getByText('मराठी')).toBeTruthy();
    // "English" appears as both the card label and its subtitle.
    expect(getAllByText('English').length).toBeGreaterThan(0);
  });

  it('selecting a language and continuing onboards and routes to Main', () => {
    const setOnboarded = jest.spyOn(prefs, 'setOnboarded').mockImplementation(() => {});
    jest.spyOn(prefs, 'setLanguage').mockImplementation(() => {});
    const nav = makeNav();

    const { getByText } = renderScreen(nav);
    fireEvent.press(getByText('हिंदी'));
    fireEvent.press(getByText('Continue'));

    expect(setOnboarded).toHaveBeenCalledWith(true);
    expect(nav.replace).toHaveBeenCalledWith(ROUTES.Main);
  });

  it('in settings mode, Save goes back instead of replacing', () => {
    jest.spyOn(prefs, 'setOnboarded').mockImplementation(() => {});
    jest.spyOn(prefs, 'setLanguage').mockImplementation(() => {});
    const nav = makeNav();

    const { getByText } = renderScreen(nav, { fromSettings: true });
    fireEvent.press(getByText('मराठी'));
    fireEvent.press(getByText('Save'));

    expect(nav.goBack).toHaveBeenCalled();
    expect(nav.replace).not.toHaveBeenCalled();
  });
});
