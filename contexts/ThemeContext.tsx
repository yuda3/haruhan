import React, { createContext, useState, useContext, useEffect, useMemo, ReactNode } from 'react';
import { ThemeMode } from '../types';
import { storageService } from '../services/storageService';
import { LIGHT_COLORS, DARK_COLORS } from '../constants/theme';
import {
  ACCENT_OPTIONS,
  DEFAULT_DESIGN,
  DESIGN_LAB_ENABLED,
  DesignChoices,
  invertScale,
} from '../constants/designLab';

interface ThemeContextType {
  mode: ThemeMode;
  colors: typeof LIGHT_COLORS;
  onAccent: string;
  design: DesignChoices;
  setDesign: (changes: Partial<DesignChoices>) => void;
  resetDesign: () => void;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('light');

  const [design, setDesignState] = useState<DesignChoices>(DEFAULT_DESIGN);

  useEffect(() => {
    loadTheme();
    if (DESIGN_LAB_ENABLED) {
      storageService
        .getDesign()
        .then(setDesignState)
        .catch((error) => console.error('Error loading design:', error));
    }
  }, []);

  const loadTheme = async () => {
    try {
      const savedMode = await storageService.getThemeMode();
      setMode(savedMode);
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newMode: ThemeMode = mode === 'light' ? 'dark' : 'light';
      await storageService.saveThemeMode(newMode);
      setMode(newMode);
    } catch (error) {
      console.error('Error toggling theme:', error);
    }
  };

  const setThemeMode = async (newMode: ThemeMode) => {
    try {
      await storageService.saveThemeMode(newMode);
      setMode(newMode);
    } catch (error) {
      console.error('Error setting theme mode:', error);
    }
  };

  const applyDesign = (next: DesignChoices) => {
    setDesignState(next);
    storageService.saveDesign(next).catch((error) => console.error('Error saving design:', error));
  };
  const setDesign = (changes: Partial<DesignChoices>) => applyDesign({ ...design, ...changes });
  const resetDesign = () => applyDesign(DEFAULT_DESIGN);

  const accent = ACCENT_OPTIONS.find((o) => o.id === design.accent) ?? ACCENT_OPTIONS[0];
  // 既存画面はメインカラーを colors.sage で参照しているため、その中身を差し替える
  const colors = useMemo(() => {
    const base = mode === 'light' ? LIGHT_COLORS : DARK_COLORS;
    if (accent.id === 'sage') return base;
    return { ...base, sage: mode === 'light' ? accent.scale : invertScale(accent.scale) };
  }, [mode, accent]);

  return (
    <ThemeContext.Provider value={{ mode, colors, onAccent: accent.onAccent, design, setDesign, resetDesign, toggleTheme, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
