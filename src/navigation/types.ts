import type { LanguageName } from '@app-types/epaper';

/** Param lists for the root stack. Extended as screens land in later modules. */
export type RootStackParamList = {
  Splash: undefined;
  LanguageSelection: { fromSettings?: boolean } | undefined;
  Main: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  EditionList: undefined;
  Reader: { date: string; language: LanguageName; startPage?: number };
  Article: { articleId: string };
  Search: undefined;
};

export type DrawerParamList = {
  HomeStack: undefined;
  LatestNews: undefined;
  Downloads: undefined;
  Bookmarks: undefined;
  Notifications: undefined;
  Profile: undefined;
  Settings: undefined;
  About: undefined;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
