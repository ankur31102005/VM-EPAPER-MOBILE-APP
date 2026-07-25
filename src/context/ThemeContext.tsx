import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
} from 'react';
import { useColorScheme } from 'react-native';
import { AppTheme, lightTheme, darkTheme } from '@theme/index';
import { prefs } from '@services/storage/storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(prefs.getThemeMode());

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    prefs.setThemeMode(next);
  }, []);

  const theme = useMemo<AppTheme>(() => {
    const resolved = mode === 'system' ? system ?? 'light' : mode;
    return resolved === 'dark' ? darkTheme : lightTheme;
  }, [mode, system]);

  const value = useMemo(() => ({ theme, mode, setMode }), [theme, mode, setMode]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

/** Access the active theme + spacing/typography tokens anywhere. */
export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
