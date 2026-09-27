// src/design/themes/useTheme.js
import { useCallback, useEffect, useState } from 'react';
import { THEMES } from './index';

const STORAGE_KEY = 'mavuno-theme';

export function useTheme() {
  const [themeId, setThemeId] = useState(
    () => localStorage.getItem(STORAGE_KEY) || 'quietCultivated'
  );

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    localStorage.setItem(STORAGE_KEY, themeId);
  }, [themeId]);

  const setTheme = useCallback((id) => {
    if (!THEMES[id]) return; // silently reject unknown theme IDs
    setThemeId(id);
  }, []);

  return { themeId, setTheme, themes: THEMES };
}