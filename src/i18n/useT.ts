import { useCallback } from 'react';
import { useLanguage } from '@context/LanguageContext';
import { STRINGS, localeOf } from './strings';

/**
 * Translation hook. `t('some.key')` returns the string in the user's chosen
 * app language (Hindi / Marathi / English), falling back to English, then to
 * the optional fallback, then to the key itself. Re-renders when the language
 * changes because it reads from LanguageContext.
 */
export const useT = () => {
  const { language } = useLanguage();
  const loc = localeOf(language);

  return useCallback(
    (key: string, fallback?: string) => {
      const entry = STRINGS[key];
      if (!entry) return fallback ?? key;
      return entry[loc] || entry.en || fallback || key;
    },
    [loc],
  );
};
