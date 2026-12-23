import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UPCOMING } from '../../constants/upcoming';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { UpcomingScreen } from '../../screens/UpcomingScreen';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

it('いまの場所から近い順に予告を並べ、選んだキャラクターを立たせる', async () => {
  await AsyncStorage.multiSet([
    ['@current_user_id', 'u1'],
    ['@user', JSON.stringify({ id: 'u1', name: '田中', character: '🐯', createdAt: '2026-01-01' })],
  ]);
  const onBack = jest.fn();
  const screen = render(<AuthProvider><ThemeProvider><UpcomingScreen onBack={onBack} /></ThemeProvider></AuthProvider>);
  await screen.findByText('いまここ');
  const titles = screen.getAllByText(/^(今日の問題|推し活の韓国語|K-ドラマの韓国語)$/).map((t) => t.props.children);
  expect(titles).toEqual(['今日の問題', ...UPCOMING.map((u) => u.title)]);
  fireEvent.press(screen.getByLabelText('ホームに戻る'));
  expect(onBack).toHaveBeenCalled();
});
