import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { getDailyQuestions } from '../../data/dailyQuestions';
import { DailyQuizScreen } from '../../screens/DailyQuizScreen';
import { DailyReviewScreen } from '../../screens/DailyReviewScreen';
import { storageService } from '../../services/storageService';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

const onClose = jest.fn();
const wrap = (screen: React.ReactElement) => render(<AuthProvider><ThemeProvider>{screen}</ThemeProvider></AuthProvider>);
const [first, second] = getDailyQuestions('grammar', 'talk1', 0);
type Screen = ReturnType<typeof wrap>;
const solve = async (screen: Screen, q: typeof first, correct: boolean) => {
  if (q.kind !== 'grammar') throw new Error();
  fireEvent.press(await screen.findByLabelText(correct ? q.answer : q.choices.find((c) => c !== q.answer)!));
  fireEvent.press(screen.getByText('答え合わせ'));
};

describe('DailyReviewScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    jest.useFakeTimers({ now: new Date(2026, 11, 24, 9), doNotFake: ['setImmediate', 'nextTick'] });
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });
  afterEach(() => jest.useRealTimers());

  it('今日の問題でまちがえた問題だけが、次の日に出る', async () => {
    const quiz = wrap(<DailyQuizScreen kind="grammar" onClose={onClose} />);
    fireEvent.press(await quiz.findByText('はじめる'));
    await solve(quiz, first, false);
    expect(await quiz.findByText('明日、もう一度出します。')).toBeTruthy();
    fireEvent.press(quiz.getByText('つぎへ'));
    await solve(quiz, second, true);
    expect(quiz.queryByText('明日、もう一度出します。')).toBeNull();
    await waitFor(async () => expect((await storageService.getDaily()).answers.grammar).toEqual([false, true]));
    expect((await storageService.getDailyReview()).queue).toEqual([]);
    jest.setSystemTime(new Date(2026, 11, 25, 0));
    expect((await storageService.getDailyReview()).queue).toEqual([first.id]);
  });

  it('次に出る日を伝え、途中でやめても続きから始まる。レベルや学習記録は変えない', async () => {
    const items = [first, second].map(({ id }) => ({ id, stage: 1 as const, due: '2026-12-24' }));
    await storageService.saveDailyReview({ date: '2026-12-23', items, queue: [], answers: [] });
    const before = wrap(<DailyReviewScreen onClose={onClose} />);
    await solve(before, first, true);
    expect(await before.findByText('1週間後に、もう一度出します。')).toBeTruthy();
    await waitFor(async () => expect((await storageService.getDailyReview()).answers).toEqual([true]));
    before.unmount();

    const after = wrap(<DailyReviewScreen onClose={onClose} />);
    await solve(after, second, false);
    expect(await after.findByText('明日、もう一度出します。')).toBeTruthy();
    fireEvent.press(after.getByText('おわる'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(await storageService.getLearningStats()).toBeNull();
    expect((await storageService.getDaily()).finishedDays).toBe(0);
  });

  it('2回目も正解なら、終わりだと伝える', async () => {
    await storageService.saveDailyReview({
      date: '2026-12-23', items: [{ id: first.id, stage: 2, due: '2026-12-24' }], queue: [], answers: [],
    });
    const screen = wrap(<DailyReviewScreen onClose={onClose} />);
    await solve(screen, first, true);
    expect(await screen.findByText('もうばっちり！この問題はこれで終わりです。')).toBeTruthy();
  });
});
