import { createNavigationContainerRef } from '@react-navigation/native';
import type { LanguageName } from '@app-types/epaper';

export const navigationRef = createNavigationContainerRef();

/**
 * Deep-link into the app from a notification payload.
 * Expects `data.articleId` OR `data.date` (+ optional `data.language`).
 */
export function navigateFromNotification(data?: Record<string, string>): void {
  if (!data || !navigationRef.isReady()) return;
  // Nested navigation params — typed loosely since this crosses navigators.
  const navigate = navigationRef.navigate as unknown as (
    name: string,
    params?: object,
  ) => void;

  if (data.articleId) {
    navigate('Main', {
      screen: 'HomeStack',
      params: { screen: 'Article', params: { articleId: data.articleId } },
    });
  } else if (data.date) {
    navigate('Main', {
      screen: 'HomeStack',
      params: {
        screen: 'Reader',
        params: {
          date: data.date,
          language: (data.language as LanguageName) ?? 'Hindi',
        },
      },
    });
  }
}
