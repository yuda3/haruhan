import React from 'react';
import { fireEvent, render, waitFor, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { PathScreen } from '../../screens/PathScreen';
import { storageService } from '../../services/storageService';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const onStart = jest.fn();
const onReplay = jest.fn();
const open = async () => {
  const screen = render(<AuthProvider><ThemeProvider><PathScreen onStart={onStart} onReplay={onReplay} onBack={jest.fn()} /></ThemeProvider></AuthProvider>);
  await screen.findByText('学習の道');
  return screen;
};

describe('PathScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });

  it('いまの場所を見せ、コースをえらぶとすぐ変わる', async () => {
    const screen = await open();
    expect(within(screen.getByTestId('course-talk1')).getByText('学習中')).toBeTruthy();
    expect(screen.getByLabelText('1日目 はじめまして いまここ')).toBeTruthy();
    // まだ終えたコースがないので、おさらいは選べない
    expect(screen.queryByLabelText('おさらいをえらぶ')).toBeNull();
    fireEvent.press(screen.getByLabelText('推し活の韓国語をえらぶ'));
    await waitFor(() => expect(within(screen.getByTestId('course-oshi')).getByText('学習中')).toBeTruthy());
    expect((await storageService.getDaily()).course).toBe('oshi');
    fireEvent.press(screen.getByText('1日目を始める'));
    expect(onStart).toHaveBeenCalledWith('listening');
  });

  it('今日の分を終えたあとは1つ先に立ち、変えたコースは明日から', async () => {
    const done = [true, true, true];
    await storageService.saveDaily({ ...(await storageService.getDaily()), answers: { listening: done, grammar: done, order: done } });
    const screen = await open();
    expect(screen.getByLabelText('2日目 これは何？ いまここ')).toBeTruthy();
    expect(screen.queryByText(/日目を始める/)).toBeNull();
    // 終えた日だけ、もう一度解ける
    fireEvent.press(screen.getByLabelText('3日目 どこにある？'));
    expect(onReplay).not.toHaveBeenCalled();
    fireEvent.press(screen.getByLabelText('1日目 はじめまして 終わり'));
    expect(onReplay).toHaveBeenCalledWith('talk1', 0);
    fireEvent.press(screen.getByLabelText('ハングルを読むをえらぶ'));
    await waitFor(() => expect(within(screen.getByTestId('course-hangul')).getByText('明日から')).toBeTruthy());
    expect((await storageService.getDaily()).course).toBe('talk1');
    fireEvent.press(screen.getByLabelText('はじめの会話をえらぶ'));
    await waitFor(() => expect(within(screen.getByTestId('course-talk1')).getByText('学習中')).toBeTruthy());
  });
});
