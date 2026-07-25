import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ProfileScreen } from '@screens/Profile/ProfileScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { historyManager } from '@services/storage/historyManager';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const Stack = createNativeStackNavigator();

const renderScreen = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('ProfileScreen', () => {
  beforeEach(() => historyManager.clear());

  it('shows identity and stat labels', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Guest Reader')).toBeTruthy());
    expect(getByText('Editions read')).toBeTruthy();
    expect(getByText('Bookmarks')).toBeTruthy();
  });

  it('lists a recent reading item', async () => {
    historyManager.add({ date: '2026-07-24', language: 'Hindi', name: 'VM', openedAt: Date.now() });
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('24 July 2026')).toBeTruthy());
  });
});
