import React from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { HomeScreen } from '../../screens/HomeScreen';
import { DailyKind } from '../../constants/daily';
import { storageService } from '../../services/storageService';

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]),
}));
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

const actions = {
  onStartDaily: jest.fn(),
  onStartDailyReview: jest.fn(),
  onStartReview: jest.fn(),
  onOpenPractice: jest.fn(),
  onOpenProfile: jest.fn(),
  onOpenUpcoming: jest.fn(),
  onOpenPath: jest.fn(),
};
const solve = async (kind: DailyKind, count = 3) => {
  const daily = await storageService.getDaily();
  await storageService.saveDaily({ ...daily, answers: { ...daily.answers, [kind]: Array(count).fill(true) } });
};
const open = async () => {
  const screen = render(<AuthProvider><ThemeProvider><HomeScreen {...actions} /></ThemeProvider></AuthProvider>);
  await screen.findByText('田中さん、おかえり！');
  return screen;
};
const stats = (lastStudyDate: string) => ['@learning_stats_u1', JSON.stringify({ currentStreak: 7, lastStudyDate })];

describe('HomeScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    jest.useFakeTimers({ now: new Date(2026, 0, 10, 23, 50) });
    await AsyncStorage.clear();
    await AsyncStorage.multiSet([
      ['@current_user_id', 'u1'],
      ['@user', JSON.stringify({ id: 'u1', name: '田中', character: '🐰', createdAt: '2026-01-01' })],
    ]);
  });
  afterEach(() => jest.useRealTimers());

  it('目を開けた子だけが短くまばたきする', async () => {
    const screen = await open();
    expect(screen.getByTestId('home-idle')).toBeTruthy();
    expect(screen.queryByTestId('companion-blink')).toBeNull();
    act(() => { jest.advanceTimersByTime(1600); });
    expect(screen.getByTestId('companion-blink')).toBeTruthy();
    act(() => { jest.advanceTimersByTime(140); });
    expect(screen.queryByTestId('companion-blink')).toBeNull();
  });

  it('視差効果を減らす設定なら動かさない', async () => {
    const reduced = jest.mocked(useReducedMotion);
    reduced.mockReturnValue(true);
    try {
      const screen = await open();
      expect(screen.queryByTestId('home-idle')).toBeNull();
    } finally {
      reduced.mockReturnValue(false);
    }
  });

  it('はじめは1問目から始める', async () => {
    const screen = await open();
    expect(screen.getByText('あと9問でおしまい')).toBeTruthy();
    expect(screen.getByText('はじめまして')).toBeTruthy();
    expect(screen.getByLabelText('レベル1、あと1日でLv.2')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('学習の道 はじめの会話　1日目 はじめまして'));
    expect(actions.onOpenPath).toHaveBeenCalled();
    expect(screen.queryByText('つぎのHARUHAN')).toBeNull();
    fireEvent.press(screen.getByText('学習を始める'));
    expect(actions.onStartDaily).toHaveBeenCalledWith('listening');
    expect(screen.getByText('0問')).toBeTruthy();
  });

  it('解いた問題に印をつけ、次の問題へ進む', async () => {
    await solve('listening');
    const screen = await open();
    expect(within(screen.getByTestId('step-listening')).getByText('できた！')).toBeTruthy();
    fireEvent.press(within(screen.getByTestId('step-grammar')).getByText('学習をつづける'));
    expect(actions.onStartDaily).toHaveBeenCalledWith('grammar');
  });

  it('1問だけ解いてやめても、続きから始められる', async () => {
    await solve('listening', 1);
    const screen = await open();
    expect(screen.getByText('あと8問でおしまい')).toBeTruthy();
    expect(screen.getByText('1 / 3問')).toBeTruthy();
    fireEvent.press(screen.getByText('学習をつづける'));
    expect(actions.onStartDaily).toHaveBeenCalledWith('listening');
  });

  it('3種類終わればおしまい。0時を過ぎると新しい問題になる', async () => {
    await solve('order');
    await solve('listening');
    await solve('grammar');
    const screen = await open();
    expect(screen.getByText('今日もおつかれさま！')).toBeTruthy();
    expect(screen.queryByText('学習をつづける')).toBeNull();
    act(() => { jest.advanceTimersByTime(1600); });
    expect(screen.queryByTestId('companion-blink')).toBeNull();
    fireEvent.press(screen.getByText('つぎのHARUHAN'));
    expect(actions.onOpenUpcoming).toHaveBeenCalled();
    await act(async () => { await jest.advanceTimersByTimeAsync(11 * 60 * 1000); });
    expect(screen.getByText('あと9問でおしまい')).toBeTruthy();
  });

  it('連続日数は昨日まで続いていれば出し、途切れたら出さない', async () => {
    await AsyncStorage.multiSet([stats('2026-01-09') as [string, string]]);
    const kept = await open();
    expect(kept.getByText('7日連続')).toBeTruthy();
    kept.unmount();
    await AsyncStorage.multiSet([stats('2026-01-08') as [string, string]]);
    expect((await open()).queryByText('7日連続')).toBeNull();
  });

  it('復習は、問題があればすぐ始め、なければ「練習」を開く', async () => {
    const none = await open();
    fireEvent.press(none.getByLabelText('復習 0問'));
    fireEvent.press(none.getByLabelText(/^テーマ/));
    expect(actions.onOpenPractice).toHaveBeenCalledTimes(2);
    expect(actions.onStartReview).not.toHaveBeenCalled();
    none.unmount();

    // 2.1.0までの結果。同じ問題は重ねて数えない
    const result = { category: 'basic', incorrectAnswers: [1, 2] };
    await AsyncStorage.setItem('@quiz_results_u1', JSON.stringify([result, { ...result, incorrectAnswers: [2, 3] }]));
    const screen = await open();
    fireEvent.press(screen.getByLabelText('復習 3問'));
    expect(actions.onStartReview).toHaveBeenCalledTimes(1);
  });

  it('前にまちがえた問題があるときだけカードを出し、終わったら押せない', async () => {
    const none = await open();
    expect(none.queryByTestId('review-card')).toBeNull();
    none.unmount();

    const items = [{ id: 'o1-01', stage: 1 as const, due: '2026-01-10' }];
    const today = { date: '2026-01-10', items, queue: ['o1-01'], answers: [] as boolean[] };
    await storageService.saveDailyReview(today);
    const waiting = await open();
    expect(waiting.getByText('あと9問でおしまい')).toBeTruthy();
    fireEvent.press(waiting.getByText('前にまちがえた1問'));
    expect(actions.onStartDailyReview).toHaveBeenCalledTimes(1);
    waiting.unmount();

    await storageService.saveDailyReview({
      ...today,
      items: [{ id: 'o1-01', stage: 2, due: '2026-01-17' }],
      answers: [true],
    });
    const done = await open();
    fireEvent.press(done.getByText('1問中1問せいかい'));
    expect(actions.onStartDailyReview).toHaveBeenCalledTimes(1);
  });

  it('まちがえた日には、明日また出ることを知らせる', async () => {
    const at = (id: string, due: string) => ({ id, stage: 1 as const, due });
    const items = [at('o1-01', '2026-01-11'), at('o1-02', '2026-01-11'), at('o1-03', '2026-01-17')];
    await storageService.saveDailyReview({ date: '2026-01-10', items, queue: [], answers: [] });
    const screen = await open();
    fireEvent.press(screen.getByText('まちがえた2問が、明日また出ます'));
    expect(actions.onStartDailyReview).not.toHaveBeenCalled();
    screen.unmount();

    await storageService.saveDailyReview({ date: '2026-01-10', items, queue: ['o1-04'], answers: [true] });
    expect((await open()).getByText('1問中1問せいかい・明日は2問')).toBeTruthy();
  });
});
