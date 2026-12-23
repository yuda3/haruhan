import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ACCENT_OPTIONS, DEFAULT_DESIGN, parseDesign } from '../../constants/designLab';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { DesignLabScreen } from '../../screens/DesignLabScreen';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const open = () => render(<ThemeProvider><DesignLabScreen onBack={jest.fn()} /></ThemeProvider>);

describe('DesignLabScreen', () => {
  beforeEach(() => AsyncStorage.clear());

  it('選択を保存し、開き直しても残る', async () => {
    const first = open();
    fireEvent.press(first.getByTestId('icon-mint'));
    fireEvent.press(first.getByTestId('accent-lavender'));
    fireEvent.press(first.getByTestId('haru-greeting'));
    expect(first.getByText('おかえり！')).toBeTruthy();
    await waitFor(async () =>
      expect(parseDesign(await AsyncStorage.getItem('@design_lab'))).toEqual({
        icon: 'mint', accent: 'lavender', homeHaru: 'greeting',
      })
    );
    first.unmount();
    const second = open();
    await waitFor(() => expect(second.getByText(/メインカラー: ラベンダー/)).toBeTruthy());
  });

  it('最初に戻せる', async () => {
    const screen = open();
    fireEvent.press(screen.getByTestId('icon-sky'));
    fireEvent.press(screen.getByText('最初に戻す'));
    expect(screen.getByText(/アイコン: コーラル/)).toBeTruthy();
  });

  it('壊れた保存値や消えた候補は既定値に戻す', () => {
    expect(parseDesign('{oops')).toEqual(DEFAULT_DESIGN);
    expect(parseDesign('{"icon":"gone","accent":"sky"}')).toEqual({ ...DEFAULT_DESIGN, accent: 'sky' });
  });

  it('新しい候補色はボタンの文字が読める（4.5:1以上）', () => {
    const lum = (hex: string) =>
      [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    ACCENT_OPTIONS.filter((o) => o.id !== 'sage').forEach((o) => {
      const [a, b] = [lum(o.scale[500]), lum(o.onAccent)].sort((x, y) => y - x);
      expect((a + 0.05) / (b + 0.05)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
