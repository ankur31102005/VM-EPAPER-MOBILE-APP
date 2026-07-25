import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { NotificationsScreen } from '@screens/Notifications/NotificationsScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { notificationManager } from '@services/storage/notificationManager';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const Stack = createNativeStackNavigator();

const renderScreen = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('NotificationsScreen', () => {
  beforeEach(() => notificationManager.clear());

  it('shows empty state', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('No notifications')).toBeTruthy());
  });

  it('lists a notification and marks all read', async () => {
    notificationManager.add({ id: '1', title: 'New Hindi edition', body: 'Read now', receivedAt: Date.now(), read: false });
    const { getByText, getByLabelText } = renderScreen();
    await waitFor(() => expect(getByText('New Hindi edition')).toBeTruthy());
    expect(notificationManager.unreadCount()).toBe(1);

    fireEvent.press(getByLabelText('Mark all as read'));
    await waitFor(() => expect(notificationManager.unreadCount()).toBe(0));
  });
});
