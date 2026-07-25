import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { prefs } from '@services/storage/storage';
import type { LanguageName } from '@app-types/epaper';

interface LanguageContextValue {
  /** Preferred edition language, or null until the user has chosen one. */
  language: LanguageName | null;
  setLanguage: (language: LanguageName) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLang] = useState<LanguageName | null>(
    (prefs.getLanguage() as LanguageName | undefined) ?? null,
  );

  const setLanguage = useCallback((next: LanguageName) => {
    setLang(next);
    prefs.setLanguage(next);
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
};

/** Access the app-wide preferred language. */
export const useLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
