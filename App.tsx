import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';

import { ThemeProvider } from '@context/ThemeContext';
import { LanguageProvider } from '@context/LanguageContext';
import { queryClient } from '@services/api/queryClient';
import { RootNavigator } from '@navigation/RootNavigator';
import { navigationRef } from '@navigation/navigationRef';
import { initMessaging } from '@services/firebase/messaging';

/** Root composition: gestures → safe area → query → theme → language → nav. */
const App: React.FC = () => {
  useEffect(() => {
    // Guarded — no-op until Firebase is configured (deployment module).
    initMessaging();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <LanguageProvider>
              <NavigationContainer ref={navigationRef}>
                <RootNavigator />
              </NavigationContainer>
            </LanguageProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
