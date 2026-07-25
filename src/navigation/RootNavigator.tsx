import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ROUTES } from '@constants/routes';
import { SplashScreen } from '@screens/Splash/SplashScreen';
import { LanguageSelectionScreen } from '@screens/LanguageSelection/LanguageSelectionScreen';
import { DrawerNavigator } from './DrawerNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const Main = DrawerNavigator;

export const RootNavigator: React.FC = () => (
  <Stack.Navigator
    initialRouteName={ROUTES.Splash}
    screenOptions={{ headerShown: false, animation: 'fade' }}>
    <Stack.Screen name={ROUTES.Splash} component={SplashScreen} />
    <Stack.Screen name={ROUTES.LanguageSelection} component={LanguageSelectionScreen} />
    <Stack.Screen name={ROUTES.Main} component={Main} />
  </Stack.Navigator>
);
