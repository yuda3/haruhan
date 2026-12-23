import React, { createContext, useState, useContext, useEffect, useMemo, useRef, ReactNode } from 'react';
import { ThemeMode } from '../types';
import { appIconService } from '../services/appIcon';
import { storageService } from '../services/storageService';
import { LIGHT_COLORS, DARK_COLORS } from '../constants/theme';
import {
  ACCENT_OPTIONS,
  Appearance,
  DEFAULT_APPEARANCE,
  invertScale,
} from '../constants/appearance';

interface ThemeContextType {
  mode: ThemeMode;
  colors: typeof LIGHT_COLORS;
  onAccent: string;
  appearance: Appearance;
  /** アプリアイコンを変えられなかったときは reject する。 */
  setAppearance: (changes: Partial<Appearance>) => Promise<void>;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('light');

  const [appearance, setAppearanceState] = useState<Appearance>(DEFAULT_APPEARANCE);
  const appearanceRef = useRef(appearance);

  useEffect(() => {
    loadTheme();
    loadAppearance();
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

  const loadAppearance = async () => {
    try {
      const saved = await storageService.getAppearance();
      // アイコンは端末側の状態が正
      // 読み込み中にユーザーが選び直していたら、その選択を優先する
      if (appearanceRef.current !== DEFAULT_APPEARANCE) return;
      const current = { ...saved, icon: appIconService.getCurrent() ?? saved.icon };
      appearanceRef.current = current;
      setAppearanceState(current);
    } catch (error) {
      console.error('Error loading appearance:', error);
    }
  };

  const setAppearance = async (changes: Partial<Appearance>) => {
    if (appIconService.isSupported && changes.icon && changes.icon !== appearanceRef.current.icon) {
      await appIconService.set(changes.icon);
    }
    // アイコンの確認ダイアログ中に別の項目が変わっていても上書きしない
    const next = { ...appearanceRef.current, ...changes };
    appearanceRef.current = next;
    setAppearanceState(next);
    try {
      await storageService.saveAppearance(next);
    } catch (error) {
      console.error('Error saving appearance:', error);
    }
  };

  const accent = ACCENT_OPTIONS.find((o) => o.id === appearance.accent) ?? ACCENT_OPTIONS[0];
  // 既存画面はメインカラーを colors.sage で参照しているため、その中身を差し替える
  const colors = useMemo(() => {
    const base = mode === 'light' ? LIGHT_COLORS : DARK_COLORS;
    if (accent.id === 'sage') return base;
    return { ...base, sage: mode === 'light' ? accent.scale : invertScale(accent.scale) };
  }, [mode, accent]);

  return (
    <ThemeContext.Provider value={{ mode, colors, onAccent: accent.onAccent, appearance, setAppearance, toggleTheme, setThemeMode }}>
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
