import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useColorScheme, Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// ── Theme definitions ─────────────────────────────────────────────
export const LightTheme = {
  dark: false,
  colors: {
    // Backgrounds
    background:    '#F8F9FA',
    surface:       '#FFFFFF',
    surfaceSecond: '#F4F6F9',
    card:          '#FFFFFF',
    border:        '#E9ECEF',

    // Text
    textPrimary:   '#2C3E50',
    textSecondary: '#6C757D',
    textMuted:     '#ADB5BD',
    textWhite:     '#FFFFFF',

    // Brand
    primary:       '#4A90E2',
    primaryDark:   '#2C6FBF',
    primaryLight:  '#EBF5FB',

    // Status
    success:       '#5CB85C',
    successLight:  '#EAFAF1',
    warning:       '#F5A623',
    warningLight:  '#FEF9E7',
    danger:        '#E74C3C',
    dangerLight:   '#FDEDEC',

    // Tab bar
    tabBar:        '#FFFFFF',
    tabBarBorder:  '#E9ECEF',
  },
};

export const DarkTheme = {
  dark: true,
  colors: {
    // Backgrounds
    background:    '#0F1117',
    surface:       '#1A1D27',
    surfaceSecond: '#232636',
    card:          '#1E2130',
    border:        '#2D3248',

    // Text
    textPrimary:   '#E8EAF0',
    textSecondary: '#9499B0',
    textMuted:     '#5C6080',
    textWhite:     '#FFFFFF',

    // Brand (slightly lighter for dark bg)
    primary:       '#5BA4F5',
    primaryDark:   '#4A90E2',
    primaryLight:  '#1A2A3F',

    // Status
    success:       '#6ECF6E',
    successLight:  '#162416',
    warning:       '#F7B84B',
    warningLight:  '#2A1F0A',
    danger:        '#F06B6B',
    dangerLight:   '#2A1010',

    // Tab bar
    tabBar:        '#1A1D27',
    tabBarBorder:  '#2D3248',
  },
};

// ── Context ───────────────────────────────────────────────────────
const ThemeContext = createContext({
  theme:       LightTheme,
  isDark:      false,
  toggleTheme: () => {},
  setDark:     () => {},
});

const THEME_KEY = 'familysync_theme';

export const ThemeProvider = ({ children }) => {
  const systemScheme   = useColorScheme();
  const [isDark, setIsDark] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const saved = await SecureStore.getItemAsync(THEME_KEY);
        if (saved !== null) {
          setIsDark(saved === 'dark');
        } else {
          setIsDark(systemScheme === 'dark');
        }
      } catch {
        setIsDark(systemScheme === 'dark');
      } finally {
        setLoaded(true);
      }
    };
    loadTheme();
  }, []);

  const toggleTheme = useCallback(async () => {
    const newDark = !isDark;
    setIsDark(newDark);
    try {
      await SecureStore.setItemAsync(THEME_KEY, newDark ? 'dark' : 'light');
    } catch {}
  }, [isDark]);

  const setDark = useCallback(async (dark) => {
    setIsDark(dark);
    try {
      await SecureStore.setItemAsync(THEME_KEY, dark ? 'dark' : 'light');
    } catch {}
  }, []);

  const theme = isDark ? DarkTheme : LightTheme;

  // Don't render until theme is loaded
  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ── Hook ──────────────────────────────────────────────────────────
export const useTheme = () => useContext(ThemeContext);

// ── Helper to get colors directly ─────────────────────────────────
export const useColors = () => useContext(ThemeContext).theme.colors;