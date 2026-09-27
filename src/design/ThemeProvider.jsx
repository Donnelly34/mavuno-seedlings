// src/design/ThemeProvider.jsx

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';

import {
  THEMES,
  DEFAULT_THEME,
  generateThemeCSS,
} from './themes';

const STORAGE_KEY = 'mavuno-theme';

const ThemeContext = createContext(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);

  if (!ctx) {
    throw new Error('useTheme must be used inside <ThemeProvider>.');
  }

  return ctx;
}

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    return stored && THEMES[stored]
      ? stored
      : DEFAULT_THEME;
  });

  // Inject all theme CSS once.
  useEffect(() => {
    let styleTag = document.getElementById('theme-tokens');

    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'theme-tokens';
      document.head.appendChild(styleTag);
    }

    styleTag.textContent = generateThemeCSS();
  }, []);

  // Switching theme = one data-theme attribute write.
  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    localStorage.setItem(STORAGE_KEY, themeId);
  }, [themeId]);

  const setTheme = useCallback((id) => {
    if (!THEMES[id]) {
      console.warn(`Theme "${id}" was not found.`);
      return;
    }

    setThemeId(id);
  }, []);

  const value = {
    themeId,
    theme: THEMES[themeId],
    setTheme,
    themes: THEMES,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// Default export required by main.jsx.
export default ThemeProvider;