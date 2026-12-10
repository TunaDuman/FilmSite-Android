import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { muiDarkTheme, muiLightTheme, navDarkTheme, navLightTheme } from '../theme/muiTheme';

const THEME_STORAGE_KEY = 'portal_theme_mode';

interface ThemeContextValue {
  isDark: boolean;
  toggleTheme: () => void;
  paperTheme: typeof muiDarkTheme;
  navigationTheme: typeof navDarkTheme;
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: true,
  toggleTheme: () => {},
  paperTheme: muiDarkTheme,
  navigationTheme: navDarkTheme,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light') {
          setIsDark(false);
        } else if (saved === 'dark') {
          setIsDark(true);
        }
      })
      .catch(() => {});
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light').catch(() => {});
      return next;
    });
  };

  const value = useMemo(
    () => ({
      isDark,
      toggleTheme,
      paperTheme: isDark ? muiDarkTheme : muiLightTheme,
      navigationTheme: isDark ? navDarkTheme : navLightTheme,
    }),
    [isDark]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
