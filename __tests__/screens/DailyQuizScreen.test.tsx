import React from 'react';
import { fireEvent, render, waitFor, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { DailyKind } from '../../constants/daily';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { speak } from '../../services/voice';
import { DAILY_UNITS } from '../../data/dailyItems';
import { getDailyQuestions } from '../../data/dailyQuestions';
import { DailyQuizScreen } from '../../screens/DailyQuizScreen';
import { storageService } from '../../services/storageService';
import { localDate } from '../../utils/localDate';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../../services/voice', () => ({ speak: jest.fn(), stopSpeaking: jest.fn() }));

const onClose = jest.fn();
const show = (kind: DailyKind) =>
  render(<AuthProvider><ThemeProvider><DailyQuizScreen kind={kind} onClose={onClose} /></ThemeProvider></AuthProvider>);
/** その日の最初なら、テーマの画面を閉じて問題へ進む。 */
const open = async (kind: DailyKind) => {
  const screen = show(kind);
  await screen.findByText(/はじめる|答え合わせ/);
  const start = screen.queryByText('はじめる');
  if (start) fireEvent.press(start);
  return screen;
};
const questions = (kind: DailyKind) => getDailyQuestions(kind, 'talk1', 0);

describe('DailyQuizScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });

  it('その日の最初だけ、今日のテーマを見せる', async () => {
    const first = show('listening');
    expect(await first.findByLabelText('レベル1、あと1日でLv.2')).toBeTruthy();
    const { title, canDo, point } = DAILY_UNITS[0][0];
    [title, canDo, point].forEach((text) => expect(first.getByText(text)).toBeTruthy());
    expect(first.queryByText('答え合わせ')).toBeNull();
    fireEvent.press(first.getByLabelText('やめる'));
    expect(onClose).toHaveBeenCalled();
    fireEvent.press(first.getByText('はじめる'));
    expect(first.getByText('答え合わせ')).toBeTruthy();
    first.unmount();

    const daily = await storageService.getDaily();
    await storageService.saveDaily({ ...daily, answers: { ...daily.answers, listening: [true] } });
    const second = show('listening');
    expect(await second.findByText('答え合わせ')).toBeTruthy();
    expect(second.queryByText('はじめる')).toBeNull();
  });

  it('並べかえ: 戻して並べ直せ、全部並べるまで答え合わせできない', async () => {
    const [q] = questions('order');
    if (q.kind !== 'order') throw new Error();
    const words = q.accepted[0].split(' ');
    const screen = await open('order');
    await screen.findByText(q.ja);
    const tap = (w: string) => fireEvent.press(screen.getByLabelText(w));

    [...words].reverse().slice(0, -1).forEach(tap);
    expect(screen.getByLabelText('答え合わせ')).toBeDisabled();
    [...words].reverse().slice(0, -1).forEach((w) => fireEvent.press(within(screen.getByTestId('tray')).getByLabelText(w)));
    words.forEach(tap);
    fireEvent.press(screen.getByText('答え合わせ'));
    expect(await screen.findByText('せいかい！')).toBeTruthy();
  });

  it('並べかえ: 使わない言葉があることを伝え、入れたら不正解にする', async () => {
    await storageService.saveDaily({ ...(await storageService.getDaily()), course: 'talk3' });
    const [q] = getDailyQuestions('order', 'talk3', 0);
    const screen = await open('order');
    expect(await screen.findByText(/使わない言葉が1つあります/)).toBeTruthy();
    q.choices.forEach((_, i) => fireEvent.press(screen.getByTestId(`block-${i}`)));
    fireEvent.press(screen.getByText('答え合わせ'));
    expect(await screen.findByText('おしい！')).toBeTruthy();
  });

  it('聞きとり: 普通とゆっくりで聞け、まちがえると正解を見せる', async () => {
    const [q] = questions('listening');
    if (q.kind !== 'listening') throw new Error();
    const screen = await open('listening');
    fireEvent.press(await screen.findByLabelText('音声を聞く'));
    fireEvent.press(screen.getByLabelText('ゆっくり聞く'));
    expect(jest.mocked(speak).mock.calls).toEqual([[q.ko], [q.ko, { slow: true }]]);
    expect(screen.queryByText(q.ko)).toBeNull();

    fireEvent.press(screen.getByLabelText(q.choices.find((c) => c !== q.answer)!));
    fireEvent.press(screen.getByText('答え合わせ'));
    expect(await screen.findByText('おしい！')).toBeTruthy();
    expect(screen.getByText(q.ko)).toBeTruthy();
    expect(screen.getByLabelText(`${q.answer} 正解`)).toBeTruthy();
  });

  it('聞きとり: 返事を選ぶ問題は、答えたあとに質問の意味も見せる', async () => {
    const q = questions('listening')[2];
    if (q.kind !== 'listening') throw new Error();
    const daily = await storageService.getDaily();
    await storageService.saveDaily({ ...daily, answers: { ...daily.answers, listening: [true, true] } });
    const screen = await open('listening');
    expect(await screen.findByText('聞こえた言葉に合う返事は？')).toBeTruthy();
    expect(screen.queryByText(q.ja)).toBeNull();
    fireEvent.press(screen.getByLabelText(q.answer));
    fireEvent.press(screen.getByText('答え合わせ'));
    expect(await screen.findByText('せいかい！')).toBeTruthy();
    expect(screen.getByText(q.ko)).toBeTruthy();
    expect(screen.getByText(q.ja)).toBeTruthy();
    expect(screen.getByText('合う返事')).toBeTruthy();
  });

  it('途中でやめても続きから始まり、3問で終わって学習記録に1回だけ入る', async () => {
    const qs = questions('grammar');
    const solve = async (screen: ReturnType<typeof show>, i: number) => {
      const q = qs[i];
      if (q.kind !== 'grammar') throw new Error();
      fireEvent.press(await screen.findByLabelText(q.answer));
      fireEvent.press(screen.getByText('答え合わせ'));
      expect(await screen.findByText(q.note!)).toBeTruthy();
      await waitFor(async () => expect((await storageService.getDaily()).answers.grammar).toHaveLength(i + 1));
    };
    const first = await open('grammar');
    await solve(first, 0);
    first.unmount(); // 解説を見たところで閉じる

    const second = await open('grammar');
    await second.findByText('2/3');
    await solve(second, 1);
    expect(await storageService.getLearningStats()).toBeNull();
    fireEvent.press(second.getByText('つぎへ'));
    await solve(second, 2);
    await waitFor(async () =>
      expect(await storageService.getLearningStats()).toMatchObject({
        totalQuizzesTaken: 1, totalCorrectAnswers: 3, totalQuestions: 3, currentStreak: 1, categoryStats: {},
      })
    );
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.press(second.getByText('おわる'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('9問すべて終えると、まちがえた表現とできた表現を分けて見せる', async () => {
    const daily = await storageService.getDaily();
    await storageService.saveDaily({
      ...daily,
      answers: { listening: [true, false, false], grammar: [false, true, true], order: [true, true] },
    });
    const q = questions('order')[2];
    if (q.kind !== 'order') throw new Error();
    const screen = await open('order');
    await screen.findByText(q.ja);
    q.accepted[0].split(' ').forEach((w) => fireEvent.press(screen.getByLabelText(w)));
    fireEvent.press(screen.getByText('答え合わせ'));
    fireEvent.press(await screen.findByText('結果を見る'));
    // レベルが上がった日は、結果の前にお祝いを見せる
    expect(screen.getByTestId('daily-spin')).toBeTruthy();
    expect(screen.getByLabelText('レベルアップ！レベル2')).toBeTruthy();
    expect(screen.getByText('これまでに1日ぶん学びました')).toBeTruthy();
    expect(screen.queryByText('ホームへ')).toBeNull();
    fireEvent.press(screen.getByText('結果を見る'));

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByTestId('daily-spin')).toBeNull();
    expect(screen.getByText('9問中6問せいかい')).toBeTruthy();
    expect(screen.getByLabelText('レベル2、あと1日でLv.3')).toBeTruthy();
    expect(screen.getByText(DAILY_UNITS[0][0].canDo)).toBeTruthy();
    expect(screen.getAllByTestId('correct')).toHaveLength(6);
    const missed = screen.getAllByTestId('missed');
    expect(missed).toHaveLength(3);
    const [, second, reply] = questions('listening');
    if (reply.kind !== 'listening') throw new Error();
    expect(within(missed[0]).getByText(second.ja)).toBeTruthy();
    expect(within(missed[1]).getByText(`合う返事は「${reply.answer}」`)).toBeTruthy();
    fireEvent.press(within(missed[1]).getByLabelText('音声を聞く'));
    await waitFor(() => expect(speak).toHaveBeenLastCalledWith(reply.ko, expect.anything()));
    // 道を1つ進んでから、ホームへ戻る
    fireEvent.press(screen.getByText('学習の道へ'));
    expect(screen.getByText('これまでに1日ぶん。続きは明日')).toBeTruthy();
    expect(screen.getByLabelText('1日目 はじめまして 終わり')).toBeTruthy();
    expect(screen.getByLabelText('2日目 これは何？ いまここ')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.press(screen.getByText('ホームへ'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('レベルが上がらない日は、お祝いを出さずに結果を見せる', async () => {
    await storageService.saveDaily({
      ...(await storageService.getDaily()),
      finishedDays: 9,
      answers: { listening: [true, true, true], grammar: [true, true, true], order: [true, true] },
    });
    const screen = await open('order');
    questions('order')[2].choices.forEach((_, i) => fireEvent.press(screen.getByTestId(`block-${i}`)));
    fireEvent.press(screen.getByText('答え合わせ'));
    fireEvent.press(await screen.findByText('結果を見る'));
    expect(screen.getByTestId('daily-spin')).toBeTruthy();
    expect(screen.queryByText('レベルアップ！')).toBeNull();
    expect(screen.getByLabelText('レベル10、あと1日でLv.11')).toBeTruthy();
  });

  describe('ハングルを読むコース', () => {
    beforeEach(async () => {
      await storageService.saveDaily({ ...(await storageService.getDaily()), course: 'hangul' });
    });
    const check = (screen: ReturnType<typeof show>) => fireEvent.press(screen.getByText('答え合わせ'));

    it('はじめに今日の文字を見せ、タップで音を聞ける。聞こえた文字を選ぶ', async () => {
      const screen = show('listening');
      fireEvent.press(await screen.findByLabelText('ㅏ ア'));
      expect(speak).toHaveBeenCalledWith('아');
      fireEvent.press(screen.getByText('はじめる'));
      expect(screen.getByText('聞こえた文字は？')).toBeTruthy();
      fireEvent.press(screen.getByLabelText('아'));
      check(screen);
      expect(await screen.findByText('せいかい！')).toBeTruthy();
    });

    it('文字に合う音: 押すと聞こえ、答えるまで文字は見えない', async () => {
      const [q] = getDailyQuestions('grammar', 'hangul', 0);
      const wrong = q.choices.findIndex((c) => c !== q.choices[q.choices.indexOf('이')]);
      const screen = await open('grammar');
      fireEvent.press(await screen.findByTestId(`sound-${wrong}`));
      expect(speak).toHaveBeenLastCalledWith(q.choices[wrong]);
      expect(screen.queryByText(q.choices[wrong])).toBeNull();
      check(screen);
      expect(await screen.findByText('おしい！')).toBeTruthy();
      expect(screen.getByText(q.choices[wrong])).toBeTruthy();
    });

    it('文字を作る: 選んだ順に組み立ち、もう一度押すと戻る', async () => {
      const [q] = getDailyQuestions('order', 'hangul', 0);
      const screen = await open('order');
      const tap = (part: string) => fireEvent.press(screen.getByTestId(`part-${q.choices.indexOf(part)}`));
      await screen.findByText('聞こえた文字を作ろう');
      tap('ㅇ');
      expect(screen.getByLabelText('答え合わせ')).toBeDisabled();
      tap('ㅜ');
      expect(within(screen.getByTestId('board')).getByText('우')).toBeTruthy();
      tap('ㅜ');
      tap('ㅗ');
      expect(within(screen.getByTestId('board')).getByText('오')).toBeTruthy();
      check(screen);
      expect(await screen.findByText('せいかい！')).toBeTruthy();
    });
  });

  it('その日の分を終えたとたんに、今日のお知らせを取り消す', async () => {
    const [ok, last] = [[true, true, true], [true, true]];
    await storageService.saveReminders({ study: false, studyAt: 1200, lastCall: true });
    await storageService.saveDaily({ ...(await storageService.getDaily()), answers: { listening: last, grammar: ok, order: ok } });
    const screen = await open('listening');
    const q = questions('listening')[2];
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
    fireEvent.press(screen.getByText(q.choices[0]));
    fireEvent.press(screen.getByText('答え合わせ'));
    await waitFor(() => expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled());
    const ids = jest.mocked(Notifications.scheduleNotificationAsync).mock.calls.map(([{ identifier }]) => identifier);
    expect(ids).not.toContain(`last-call-${localDate()}`);
  });
});
