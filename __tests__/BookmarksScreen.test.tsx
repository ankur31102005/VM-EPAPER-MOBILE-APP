import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { BookmarksScreen } from '@screens/Bookmarks/BookmarksScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { bookmarkManager } from '@services/storage/bookmarkManager';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const Stack = createNativeStackNavigator();

const renderScreen = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Bookmarks" component={BookmarksScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('BookmarksScreen', () => {
  beforeEach(() => {
    bookmarkManager.list().slice().forEach(b => bookmarkManager.remove(b.id));
  });

  it('shows empty state with no bookmarks', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('No bookmarks yet')).toBeTruthy());
  });

  it('lists a saved article bookmark', async () => {
    bookmarkManager.add({
      type: 'article',
      id: 'a1',
      title: 'Saved headline',
      date: '2026-07-24',
      page_number: 1,
      savedAt: 1000,
    });
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Saved headline')).toBeTruthy());
  });
});
