import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, ThemeColors } from './colors';
import { Typography } from './typography';
import { Spacing, BorderRadius } from './spacing';

export { Colors, Typography, Spacing, BorderRadius };

export interface Theme {
  colors: ThemeColors;
  typography: typeof Typography;
  spacing: typeof Spacing;
  borderRadius: typeof BorderRadius;
  isDark: boolean;
}

export const getTheme = (isDark: boolean): Theme => ({
  colors: isDark ? Colors.dark : Colors.light,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  isDark,
});

interface ThemeContextValue {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemColorScheme === 'dark');

  useEffect(() => {
    setIsDark(systemColorScheme === 'dark');
  }, [systemColorScheme]);

  const theme = getTheme(isDark);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  return React.createElement(
    ThemeContext.Provider,
    { value: { theme, isDark, toggleTheme } },
    children
  );
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
