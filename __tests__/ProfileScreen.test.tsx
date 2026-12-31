import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ProfileScreen } from '@screens/Profile/ProfileScreen';
import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { historyManager } from '@services/storage/historyManager';
import { prefs } from '@services/storage/storage';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, left: 0, right: 0, bottom: 0 } };
const Stack = createNativeStackNavigator();

const renderScreen = () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>
        <LanguageProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </LanguageProvider>
        </ThemeProvider>
    </SafeAreaProvider>,
  );

describe('ProfileScreen', () => {
  beforeEach(() => historyManager.clear());

  it('shows identity and form labels', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Guest Reader')).toBeTruthy());
    expect(getByText('Full Name')).toBeTruthy();
    expect(getByText('Save Changes')).toBeTruthy();
  });

  it('prefills saved profile data', async () => {
    prefs.setProfile({ name: 'Asha', email: '', mobile: '' });
    const { getByDisplayValue } = renderScreen();
    await waitFor(() => expect(getByDisplayValue('Asha')).toBeTruthy());
  });
});
