import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ROUTES } from '@constants/routes';
import { HomeScreen } from '@screens/Home/HomeScreen';
import { ReaderScreen } from '@screens/Reader/ReaderScreen';
import { ArticleScreen } from '@screens/Article/ArticleScreen';
import { EditionListScreen } from '@screens/EditionList/EditionListScreen';
import { SearchScreen } from '@screens/Search/SearchScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export const HomeStack: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={ROUTES.Home} component={HomeScreen} />
    <Stack.Screen name={ROUTES.EditionList} component={EditionListScreen} />
    {/* Opening an ePaper fades in (paired with a subtle scale-in inside the reader). */}
    <Stack.Screen name={ROUTES.Reader} component={ReaderScreen} options={{ animation: 'fade' }} />
    <Stack.Screen name={ROUTES.Article} component={ArticleScreen} options={{ animation: 'fade' }} />
    <Stack.Screen name={ROUTES.Search} component={SearchScreen} />
  </Stack.Navigator>
);
