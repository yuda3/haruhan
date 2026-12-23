import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY_STEPS } from '../../constants/daily';
import { DAILY_UNITS } from '../../data/dailyItems';
import { getDailyQuestions, getMixedQuestions, questionsFor, unitFor } from '../../data/dailyQuestions';
import { storageService } from '../../services/storageService';

const done = [true, false, false]; // 正答率は関係ない
const all = { listening: done, grammar: done, order: done };
const at = (d: number, h = 9) => jest.setSystemTime(new Date(2026, 11, d, h));
const where = async () => {
  const { finishedDays, group, day, answers } = await storageService.getDaily(0);
  return [finishedDays, group + 1, day + 1, Object.values(answers).flat().length];
};
const finish = async () => storageService.saveDaily({ ...(await storageService.getDaily(0)), answers: all });

describe('今日の問題の進み方', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    at(1);
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });
  afterEach(() => jest.useRealTimers());

  it('いつ始めても1日目から。終えた日のうちは進まず、次の日に進む', async () => {
    expect(await where()).toEqual([0, 1, 1, 0]);
    await finish();
    at(1, 23);
    expect(await where()).toEqual([0, 1, 1, 9]);
    at(2, 0);
    expect(await where()).toEqual([1, 1, 2, 0]);
  });

  it('何日休んでも、次の1日分だけ進む', async () => {
    await finish();
    at(20);
    expect(await where()).toEqual([1, 1, 2, 0]);
    at(25);
    expect(await where()).toEqual([1, 1, 2, 0]);
  });

  it('途中でやめた日は、次の日も同じところから続ける', async () => {
    await storageService.saveDaily({ ...(await storageService.getDaily(0)), answers: { ...all, order: [true] } });
    at(2);
    expect(await where()).toEqual([0, 1, 1, 7]);
    await finish();
    expect(await where()).toEqual([0, 1, 1, 9]);
    at(3);
    expect(await where()).toEqual([1, 1, 2, 0]);
  });

  it('問題群を順に解き、全部終えたら、これまでの問題をまぜて出す', async () => {
    const total = DAILY_UNITS.flat().length;
    const order: string[] = [];
    for (let d = 1; d <= total * 2; d++) {
      at(d);
      const progress = await storageService.getDaily(0);
      expect(progress.finishedDays).toBe(d - 1);
      expect(unitFor(progress).title).toBe(DAILY_UNITS.flat()[d - 1]?.title ?? 'おさらい');
      order.push(...DAILY_STEPS.flatMap(({ kind }) => questionsFor(progress, kind).map((q) => q.id)));
      await finish();
    }
    // どちらの一回りでも全問が1回ずつ出て、2回目は順番が違う
    const [first, second] = [order.slice(0, total * 9), order.slice(total * 9)];
    expect(new Set(first).size).toBe(total * 9);
    expect([...second].sort()).toEqual([...first].sort());
    expect(second).not.toEqual(first);
  });

  it('途中の問題群から始めた人には、その前の問題をまぜない', async () => {
    const early = new Set(DAILY_STEPS.flatMap(({ kind }) =>
      DAILY_UNITS[0].flatMap((_, day) => getDailyQuestions(kind, 0, day).map((q) => q.id))));
    for (let turn = 0; turn < 30; turn++) {
      DAILY_STEPS.forEach(({ kind }) =>
        getMixedQuestions(kind, 1, turn).forEach((q) => expect(early.has(q.id)).toBe(false)));
    }
  });

  describe('2.0.0 からの引き継ぎ', () => {
    const none = { listening: [], grammar: [], order: [] };
    const from200 = async (record: object, dailyKinds?: number, startGroup = 0) => {
      await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-12-01', round: 1, answers: none, ...record }));
      if (dailyKinds !== undefined) {
        const categoryStats = { basic: { quizzesTaken: 4 }, sns: { quizzesTaken: 1 } };
        await AsyncStorage.setItem('@learning_stats_u1', JSON.stringify({ totalQuizzesTaken: dailyKinds + 5, categoryStats }));
      }
      const { finishedDays, group, day, startGroup: start } = await storageService.getDaily(startGroup);
      return [finishedDays, group, day, start];
    };

    it('終えた日数を引き継ぎ、解いていた問題群と日から続ける', async () => {
      expect(await from200({ level: 0, day: 3 })).toEqual([3, 0, 3, 0]);
      expect(await from200({ level: 1, day: 2 }, 27)).toEqual([9, 1, 2, 0]);
      expect(await from200({ level: 0, day: 4, round: 2 }, 75)).toEqual([25, 0, 4, 0]);
    });

    it('答えの途中なら、その答えも残る', async () => {
      await from200({ level: 0, day: 3, answers: { ...none, listening: done } }, 10);
      expect(await where()).toEqual([3, 1, 4, 3]);
    });

    it('7日目を終えていたら、新しく増えた8日目に進む', async () => {
      await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-11-30', level: 0, day: 6, round: 1, answers: all }));
      expect(await where()).toEqual([7, 1, 8, 0]);
    });

    it('途中の問題群から始めた人は、解いていない日を数えない', async () => {
      expect(await from200({ level: 1, day: 2 }, 6, 1)).toEqual([2, 1, 2, 1]);
      expect(await from200({ level: 1, day: 2 }, undefined, 1)).toEqual([2, 1, 2, 1]);
      // 最初から始めて、あとで中級を選んだ人
      expect(await from200({ level: 1, day: 2 }, 27, 1)).toEqual([9, 1, 2, 0]);
    });
  });

  it('日付で問題を決めていたころの記録は使わず、1日目から始める', async () => {
    await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-12-01', level: 0, answers: all }));
    expect(await where()).toEqual([0, 1, 1, 0]);
  });
});
