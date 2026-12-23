import React from 'react';
import { Alert } from 'react-native';
import { expo } from '../../app.json';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ACCENT_OPTIONS, DEFAULT_APPEARANCE, ICON_OPTIONS, parseAppearance } from '../../constants/appearance';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { KisekaeScreen } from '../../screens/KisekaeScreen';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('expo-alternate-app-icons', () => ({
  supportsAlternateIcons: true,
  getAppIconName: jest.fn(() => null),
  setAlternateAppIcon: jest.fn(async (name) => name),
}));
const icons = jest.requireMock('expo-alternate-app-icons');

const open = () =>
  render(<AuthProvider><ThemeProvider><KisekaeScreen onBack={jest.fn()} /></ThemeProvider></AuthProvider>);

describe('KisekaeScreen', () => {
  beforeEach(() => AsyncStorage.clear());

  beforeEach(() => jest.clearAllMocks());

  it('色とハルを保存し、開き直しても残る', async () => {
    // 以前のバージョンで動物の絵文字を選んだ人
    await AsyncStorage.multiSet([
      ['@current_user_id', 'u1'],
      ['@user', JSON.stringify({ id: 'u1', name: '田中', character: '🐰', createdAt: '2026-01-01' })],
    ]);
    const first = open();
    fireEvent.press(first.getByTestId('accent-lavender'));
    await waitFor(async () => {
      fireEvent.press(first.getByTestId('haru:pencil'));
      expect(first.getByTestId('haru:pencil')).toBeChecked();
    });
    expect(parseAppearance(await AsyncStorage.getItem('@appearance'))).toEqual({ icon: 'coral', accent: 'lavender' });
    first.unmount();
    const second = open();
    await waitFor(() => expect(second.getByTestId('accent-lavender')).toBeChecked());
    await waitFor(() => expect(second.getByTestId('haru:pencil')).toBeChecked());
  });

  it('本物のアプリアイコンを変え、標準色なら元に戻す', async () => {
    const screen = open();
    fireEvent.press(screen.getByTestId('icon-mint'));
    await waitFor(() => expect(screen.getByTestId('icon-mint')).toBeChecked());
    expect(icons.setAlternateAppIcon).toHaveBeenLastCalledWith('Mint');
    fireEvent.press(screen.getByTestId('icon-coral'));
    await waitFor(() => expect(icons.setAlternateAppIcon).toHaveBeenLastCalledWith(null));
  });

  it('アイコンを変えられなければ選択も変えない', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    icons.setAlternateAppIcon.mockRejectedValueOnce(new Error('denied'));
    const screen = open();
    fireEvent.press(screen.getByTestId('icon-sky'));
    await waitFor(() => expect(alert).toHaveBeenCalled());
    expect(screen.getByTestId('icon-coral')).toBeChecked();
  });

  it('アイコン候補は app.json にすべて登録されている', () => {
    const registered = (expo.plugins[0][1] as { name: string }[]).map((i) => i.name.toLowerCase());
    expect([...registered, 'coral'].sort()).toEqual(ICON_OPTIONS.map((o) => o.id).sort());
  });

  it('壊れた保存値や消えた候補は既定値に戻す', () => {
    expect(parseAppearance('{oops')).toEqual(DEFAULT_APPEARANCE);
    expect(parseAppearance('{"icon":"gone","accent":"sky"}')).toEqual({ ...DEFAULT_APPEARANCE, accent: 'sky' });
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
