import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';

import { ROUTES } from '@constants/routes';
import { HomeStack } from './HomeStack';
import { DrawerContent } from './DrawerContent';
import { LatestNewsScreen } from '@screens/LatestNews/LatestNewsScreen';
import { DownloadsScreen } from '@screens/Downloads/DownloadsScreen';
import { BookmarksScreen } from '@screens/Bookmarks/BookmarksScreen';
import { ProfileScreen } from '@screens/Profile/ProfileScreen';
import { SettingsScreen } from '@screens/Settings/SettingsScreen';
import { NotificationsScreen } from '@screens/Notifications/NotificationsScreen';
import { AboutScreen } from '@screens/About/AboutScreen';
import type { DrawerParamList } from './types';

const Drawer = createDrawerNavigator<DrawerParamList>();

export const DrawerNavigator: React.FC = () => (
  <Drawer.Navigator
    drawerContent={props => <DrawerContent {...props} />}
    screenOptions={{ headerShown: false, drawerType: 'front' }}>
    <Drawer.Screen name="HomeStack" component={HomeStack} />
    <Drawer.Screen name={ROUTES.LatestNews} component={LatestNewsScreen} />
    <Drawer.Screen name={ROUTES.Downloads} component={DownloadsScreen} />
    <Drawer.Screen name={ROUTES.Bookmarks} component={BookmarksScreen} />
    <Drawer.Screen name={ROUTES.Notifications} component={NotificationsScreen} />
    <Drawer.Screen name={ROUTES.Profile} component={ProfileScreen} />
    <Drawer.Screen name={ROUTES.Settings} component={SettingsScreen} />
    <Drawer.Screen name={ROUTES.About} component={AboutScreen} />
  </Drawer.Navigator>
);
