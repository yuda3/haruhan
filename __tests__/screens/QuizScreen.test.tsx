import React from 'react';
import { fireEvent, render, waitFor, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { questionKey, questionsInTheme, quizQuestions } from '../../data/quizzes';
import { QuizScreen, QuizSource } from '../../screens/QuizScreen';
import { storageService } from '../../services/storageService';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../../services/voice', () => ({ speak: jest.fn(), stopSpeaking: jest.fn() }));

const onClose = jest.fn();
const open = async (source: QuizSource) => {
  const screen = render(<AuthProvider><ThemeProvider><QuizScreen source={source} onClose={onClose} /></ThemeProvider></AuthProvider>);
  await screen.findByText('答え合わせ');
  return screen;
};
type Screen = Awaited<ReturnType<typeof open>>;

/** いま出ている問題を、問題文と選択肢から探す。 */
const current = (screen: Screen) => {
  const options = screen.getAllByRole('radio').map((o) => o.props.accessibilityLabel).sort();
  return quizQuestions.find(
    (q) => screen.queryByText(q.question) && JSON.stringify([...q.options].sort()) === JSON.stringify(options)
  )!;
};
const solve = async (screen: Screen, correct: boolean) => {
  const q = current(screen);
  const answer = q.options[q.correctAnswer];
  fireEvent.press(screen.getByLabelText(correct ? answer : q.options.find((o) => o !== answer)!));
  fireEvent.press(screen.getByText('答え合わせ'));
  expect(await screen.findByText(correct ? 'せいかい！' : 'おしい！')).toBeTruthy();
  return questionKey(q);
};

describe('QuizScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await AsyncStorage.multiSet([
      ['@current_user_id', 'u1'],
      ['@user', JSON.stringify({ id: 'u1', name: '田中', createdAt: '2026-01-01' })],
    ]);
  });

  it('選ぶまで答え合わせはできず、答えたあとは変えられない', async () => {
    const screen = await open({ kind: 'theme', theme: 'basic', count: 5 });
    fireEvent.press(screen.getByText('答え合わせ'));
    expect(screen.queryByText(/せいかい！|おしい！/)).toBeNull();
    await solve(screen, true);
    screen.getAllByRole('radio').forEach((o) => expect(o.props.accessibilityState.disabled).toBe(true));
  });

  it('まちがえた問題は、途中でやめても復習に入る', async () => {
    const screen = await open({ kind: 'theme', theme: 'travel_daily', count: 5 });
    const key = await solve(screen, false);
    expect(screen.getByText('「練習」の復習に入れました。')).toBeTruthy();
    await waitFor(async () => expect(await storageService.getMissed()).toEqual([key]));
    fireEvent.press(screen.getByLabelText('やめる'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(await storageService.getCategoryProgress()).toEqual([]);
  });

  it('テーマを最後まで解くと、結果を見せて記録する', async () => {
    const screen = await open({ kind: 'theme', theme: 'fanLetter', count: 5 });
    for (let i = 0; i < 5; i++) {
      await solve(screen, i !== 0);
      fireEvent.press(screen.getByText(i === 4 ? '結果を見る' : 'つぎへ'));
    }
    expect(await screen.findByText('5問中4問せいかい')).toBeTruthy();
    expect(screen.getAllByTestId('missed')).toHaveLength(1);
    await waitFor(async () => expect(await storageService.getQuizResults()).toHaveLength(1));
    expect(await storageService.getCategoryProgress()).toMatchObject([{ category: 'fanLetter', completedQuizzes: 1, bestScore: 80 }]);
    expect(await storageService.getLearningStats()).toMatchObject({ totalQuestions: 5, totalCorrectAnswers: 4, currentStreak: 1 });

    fireEvent.press(screen.getByText('もう一度'));
    expect(await screen.findByText('1/5')).toBeTruthy();
  });

  it('復習で正解した問題だけが、復習から外れる', async () => {
    // 番号が重なっている2問。片方を解いても、もう片方は残る
    const a = questionsInTheme('travel_daily').find((q) => q.category === 'travel' && quizQuestions.some((b) => b.category === 'basic' && b.id === q.id))!;
    const keys = [`basic:${a.id}`, questionKey(a)];
    await AsyncStorage.setItem('@missed_u1', JSON.stringify(keys));
    const screen = await open({ kind: 'review' });
    expect(screen.getByText('1/2')).toBeTruthy();
    const solved = await solve(screen, true);
    expect(screen.getByText('もうばっちり！復習から外しました。')).toBeTruthy();
    fireEvent.press(screen.getByText('つぎへ'));
    const left = await solve(screen, false);
    expect([solved, left].sort()).toEqual([...keys].sort());
    fireEvent.press(screen.getByText('結果を見る'));
    await waitFor(async () => expect(await storageService.getMissed()).toEqual([left]));
    expect(await storageService.getLearningStats()).toBeNull();
    fireEvent.press(await screen.findByText('練習にもどる'));
    expect(onClose).toHaveBeenCalled();
  });

  it('おまかせは10問出し、どのテーマの回数にも数えない', async () => {
    const screen = await open({ kind: 'random' });
    for (let i = 0; i < 10; i++) {
      await solve(screen, true);
      fireEvent.press(screen.getByText(i === 9 ? '結果を見る' : 'つぎへ'));
    }
    expect(within(screen.root).getByText('ぜんぶせいかい！')).toBeTruthy();
    await waitFor(async () => expect(await storageService.getLearningStats()).toMatchObject({ totalQuestions: 10 }));
    expect(await storageService.getCategoryProgress()).toEqual([]);
  });
});
