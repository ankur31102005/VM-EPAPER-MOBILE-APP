import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SettingsScreen } from '@screens/Settings/SettingsScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { prefs } from '@services/storage/storage';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const Stack = createNativeStackNavigator();

const renderScreen = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <LanguageProvider>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Settings" component={SettingsScreen} />
              </Stack.Navigator>
            </NavigationContainer>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};

describe('SettingsScreen', () => {
  afterEach(() => jest.restoreAllMocks());

  it('renders the settings sections', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('APPEARANCE')).toBeTruthy());
    expect(getByText('Clear downloads')).toBeTruthy();
    expect(getByText('Default voice')).toBeTruthy();
  });

  it('changes the theme mode', () => {
    const spy = jest.spyOn(prefs, 'setThemeMode');
    const { getByLabelText } = renderScreen();
    fireEvent.press(getByLabelText('Theme Dark'));
    expect(spy).toHaveBeenCalledWith('dark');
  });
});
