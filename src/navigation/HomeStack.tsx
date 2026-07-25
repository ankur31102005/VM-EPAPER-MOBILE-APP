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
    <Stack.Screen name={ROUTES.Reader} component={ReaderScreen} />
    <Stack.Screen name={ROUTES.Article} component={ArticleScreen} />
    <Stack.Screen name={ROUTES.Search} component={SearchScreen} />
  </Stack.Navigator>
);
