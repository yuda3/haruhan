import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY_STEPS } from '../../constants/daily';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { getDailyQuestions } from '../../data/dailyQuestions';
import { ReplayScreen } from '../../screens/ReplayScreen';
import { storageService } from '../../services/storageService';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../../services/voice', () => ({ speak: jest.fn(), stopSpeaking: jest.fn() }));

it('終えた日の9問を通して解き、記録は何も変えない', async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem('@current_user_id', 'u1');
  await storageService.saveDaily({ ...(await storageService.getDaily()), course: 'hangul', days: { hangul: 2 } });
  const onClose = jest.fn();
  const screen = render(<AuthProvider><ThemeProvider><ReplayScreen course="hangul" day={0} onClose={onClose} /></ThemeProvider></AuthProvider>);
  await screen.findByText('基本の母音');
  const read = async () => [...(await AsyncStorage.multiGet(await AsyncStorage.getAllKeys()))].sort();
  const before = await read();
  expect(screen.queryByText(/^Lv\./)).toBeNull();
  fireEvent.press(screen.getByText('はじめる'));

  const questions = DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, 'hangul', 0));
  questions.forEach((q, i) => {
    expect(screen.getByText(`${i + 1}/9`)).toBeTruthy();
    // 最初の1問だけまちがえる
    if (q.kind === 'letter') fireEvent.press(screen.getByLabelText(i === 0 ? q.choices.find((c) => c !== q.answer)! : q.answer));
    if (q.kind === 'sound') fireEvent.press(screen.getByTestId(`sound-${q.choices.indexOf(q.answer)}`));
    if (q.kind === 'build') {
      const used: number[] = [];
      q.parts.forEach((part) => {
        const at = q.choices.findIndex((c, n) => c === part && !used.includes(n));
        used.push(at);
        fireEvent.press(screen.getByTestId(`part-${at}`));
      });
    }
    fireEvent.press(screen.getByText('答え合わせ'));
    expect(screen.getByText(i === 0 ? 'おしい！' : 'せいかい！')).toBeTruthy();
    fireEvent.press(screen.getByText(i === 8 ? '結果を見る' : 'つぎへ'));
  });
  expect(screen.getByText('9問中8問せいかい')).toBeTruthy();
  expect(await read()).toEqual(before);
  fireEvent.press(screen.getByText('学習の道へ'));
  expect(onClose).toHaveBeenCalled();
});
