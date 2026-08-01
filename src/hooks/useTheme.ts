import { useEffect } from 'react';

type Theme = 'theme-ongoing' | 'theme-entry';

export function useTheme(theme: Theme) {
  useEffect(() => {
    // Remove all theme classes first
    document.body.classList.remove('theme-ongoing', 'theme-entry');
    // Add the requested theme
    document.body.classList.add(theme);

    // Cleanup when component unmounts (optional, but good practice to revert to default if needed)
    return () => {
      document.body.classList.remove(theme);
    };
  }, [theme]);
}
