/** Centralized route names — avoids magic strings across navigators. */

export const ROUTES = {
  // Root stack
  Splash: 'Splash',
  LanguageSelection: 'LanguageSelection',
  Main: 'Main',

  // Home stack
  Home: 'Home',
  EditionList: 'EditionList',
  Reader: 'Reader',
  Article: 'Article',
  Search: 'Search',

  // Drawer
  LatestNews: 'LatestNews',
  Downloads: 'Downloads',
  Bookmarks: 'Bookmarks',
  Notifications: 'Notifications',
  Profile: 'Profile',
  Settings: 'Settings',
  About: 'About',
} as const;

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];
