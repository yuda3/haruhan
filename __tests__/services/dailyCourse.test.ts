import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY_STEPS } from '../../constants/daily';
import { CourseId, DailyProgress } from '../../constants/daily';
import { COURSES, findCourse } from '../../data/courses';
import { getDailyQuestions, getMixedQuestions, questionsFor, unitFor } from '../../data/dailyQuestions';
import { chooseCourse, positionOf } from '../../utils/dailyCourse';
import { storageService } from '../../services/storageService';

const done = [true, false, false]; // 正答率は関係ない
const all = { listening: done, grammar: done, order: done };
const at = (d: number, h = 9) => jest.setSystemTime(new Date(2026, 11, d, h));
const where = async () => {
  const { finishedDays, course, days, answers } = await storageService.getDaily();
  return [finishedDays, course, (days[course as CourseId] ?? 0) + 1, Object.values(answers).flat().length];
};
const finish = async () => storageService.saveDaily({ ...(await storageService.getDaily()), answers: all });

describe('今日の問題の進み方', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    at(1);
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });
  afterEach(() => jest.useRealTimers());

  it('いつ始めても1日目から。終えた日のうちは進まず、次の日に進む', async () => {
    expect(await where()).toEqual([0, 'talk1', 1, 0]);
    await finish();
    at(1, 23);
    expect(await where()).toEqual([0, 'talk1', 1, 9]);
    at(2, 0);
    expect(await where()).toEqual([1, 'talk1', 2, 0]);
  });

  it('何日休んでも、次の1日分だけ進む', async () => {
    await finish();
    at(20);
    expect(await where()).toEqual([1, 'talk1', 2, 0]);
    at(25);
    expect(await where()).toEqual([1, 'talk1', 2, 0]);
  });

  it('途中でやめた日は、次の日も同じところから続ける', async () => {
    await storageService.saveDaily({ ...(await storageService.getDaily()), answers: { ...all, order: [true] } });
    at(2);
    expect(await where()).toEqual([0, 'talk1', 1, 7]);
    await finish();
    expect(await where()).toEqual([0, 'talk1', 1, 9]);
    at(3);
    expect(await where()).toEqual([1, 'talk1', 2, 0]);
  });

  it('問題群を順に解き、全部終えたら、これまでの問題をまぜて出す', async () => {
    const units = ['talk1', 'talk2', 'talk3'].flatMap((id) => findCourse(id as CourseId)!.units);
    const total = units.length;
    const order: string[] = [];
    for (let d = 1; d <= total * 2; d++) {
      at(d);
      const progress = await storageService.getDaily();
      expect(progress.finishedDays).toBe(d - 1);
      expect(unitFor(progress).title).toBe(units[d - 1]?.title ?? 'おさらい');
      order.push(...DAILY_STEPS.flatMap(({ kind }) => questionsFor(progress, kind).map((q) => q.id)));
      await finish();
    }
    // どちらの一回りでも全問が1回ずつ出て、2回目は順番が違う
    const [first, second] = [order.slice(0, total * 9), order.slice(total * 9)];
    expect(new Set(first).size).toBe(total * 9);
    expect([...second].sort()).toEqual([...first].sort());
    expect(second).not.toEqual(first);
  });

  it('途中のコースから始めた人には、その前の問題をまぜない', () => {
    const early = new Set(DAILY_STEPS.flatMap(({ kind }) =>
      findCourse('talk1')!.units.flatMap((_, day) => getDailyQuestions(kind, 'talk1', day).map((q) => q.id))));
    for (let turn = 0; turn < 30; turn++) {
      DAILY_STEPS.forEach(({ kind }) =>
        getMixedQuestions(kind, ['talk2', 'talk3'], turn).forEach((q) => expect(early.has(q.id)).toBe(false)));
    }
  });

  describe('コースを変える', () => {
    const choose = async (course: DailyProgress['course']) =>
      storageService.saveDaily(chooseCourse(await storageService.getDaily(), course));
    const answerOne = async () => {
      const daily = await storageService.getDaily();
      await storageService.saveDaily({ ...daily, answers: { ...daily.answers, listening: [true] } });
    };

    it('途中で変えると、すぐ変わる。戻れば答えの続きから', async () => {
      await answerOne();
      await choose('hangul');
      expect(await where()).toEqual([0, 'hangul', 1, 0]);
      await choose('talk1');
      expect(await where()).toEqual([0, 'talk1', 1, 1]);
    });

    it('今日の分を終えたあとなら、明日から変わる。選び直すこともできる', async () => {
      await finish();
      await choose('oshi');
      expect(await where()).toEqual([0, 'talk1', 1, 9]);
      expect(positionOf(await storageService.getDaily())).toEqual({ course: 'oshi', day: 0 });
      at(2);
      expect(await where()).toEqual([1, 'oshi', 1, 0]);
      await finish();
      await choose('talk1');
      await choose('oshi');
      at(3);
      expect(await where()).toEqual([2, 'oshi', 2, 0]);
      await choose('talk1');
      expect(await where()).toEqual([2, 'talk1', 2, 0]);
    });

    it('寄り道コースを終えたら、もとのコースの続きに戻る', async () => {
      await finish();
      at(2);
      await choose('oshi');
      for (let d = 2; d < 9; d++) {
        at(d);
        await finish();
      }
      at(9);
      expect(await where()).toEqual([8, 'talk1', 2, 0]);
    });

    it('ハングルを終えたら、もう終えたコースは飛ばして次へ進む', async () => {
      const days = { talk1: 14, talk2: 3, hangul: 6 };
      await storageService.saveDaily({ date: '2026-12-01', finishedDays: 23, course: 'hangul', days, answers: all });
      at(2);
      expect(await where()).toEqual([24, 'talk2', 4, 0]);
    });

    it('全部終えていれば、おさらいのまま。寄り道のあともおさらいに戻る', async () => {
      const days = { talk1: 14, talk2: 7, talk3: 7, oshi: 6 };
      await storageService.saveDaily({ date: '2026-12-01', finishedDays: 34, course: 'oshi', back: 'mixed', days, answers: all });
      at(2);
      const daily = await storageService.getDaily();
      expect(daily.course).toBe('mixed');
      expect(COURSES.every(({ id, units }) => id === 'hangul' || daily.days[id] === units.length)).toBe(true);
      expect(questionsFor(daily, 'order')).toHaveLength(3);
    });
  });

  describe('2.1.0 からの引き継ぎ', () => {
    const from210 = async (record: object) => {
      await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-12-01', finishedDays: 9, startGroup: 0, answers: all, ...record }));
      const { finishedDays, course, days, answers } = await storageService.getDaily();
      return { finishedDays, course, days, answered: Object.values(answers).flat().length };
    };

    it('レベルも、解いていたところも、今日の答えも変わらない', async () => {
      expect(await from210({ group: 0, day: 9 })).toEqual({ finishedDays: 9, course: 'talk1', days: { talk1: 9 }, answered: 9 });
      expect(await from210({ group: 2, day: 3, startGroup: 1 })).toEqual({ finishedDays: 9, course: 'talk3', days: { talk2: 7, talk3: 3 }, answered: 9 });
    });

    it('全部終えていた人は、おさらいが続く', async () => {
      expect(await from210({ group: 3, day: 0, finishedDays: 40 })).toEqual({ finishedDays: 40, course: 'mixed', days: { talk1: 14, talk2: 7, talk3: 7 }, answered: 9 });
    });
  });

  describe('2.0.0 からの引き継ぎ', () => {
    const none = { listening: [], grammar: [], order: [] };
    const from200 = async (record: object, dailyKinds?: number, level?: string) => {
      await AsyncStorage.setItem('@user', JSON.stringify({ id: 'u1', name: '田中', level }));
      await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-12-01', round: 1, answers: none, ...record }));
      if (dailyKinds !== undefined) {
        const categoryStats = { basic: { quizzesTaken: 4 }, sns: { quizzesTaken: 1 } };
        await AsyncStorage.setItem('@learning_stats_u1', JSON.stringify({ totalQuizzesTaken: dailyKinds + 5, categoryStats }));
      }
      const { finishedDays, course, days } = await storageService.getDaily();
      return [finishedDays, course, days];
    };

    it('終えた日数を引き継ぎ、解いていた問題群と日から続ける', async () => {
      expect(await from200({ level: 0, day: 3 })).toEqual([3, 'talk1', { talk1: 3 }]);
      expect(await from200({ level: 1, day: 2 }, 27)).toEqual([9, 'talk2', { talk1: 14, talk2: 2 }]);
      expect(await from200({ level: 0, day: 4, round: 2 }, 75)).toEqual([25, 'talk1', { talk1: 4 }]);
    });

    it('答えの途中なら、その答えも残る', async () => {
      await from200({ level: 0, day: 3, answers: { ...none, listening: done } }, 10);
      expect(await where()).toEqual([3, 'talk1', 4, 3]);
    });

    it('7日目を終えていたら、新しく増えた8日目に進む', async () => {
      await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-11-30', level: 0, day: 6, round: 1, answers: all }));
      expect(await where()).toEqual([7, 'talk1', 8, 0]);
    });

    it('途中の問題群から始めた人は、解いていない日を数えない', async () => {
      expect(await from200({ level: 1, day: 2 }, 6, 'intermediate')).toEqual([2, 'talk2', { talk2: 2 }]);
      expect(await from200({ level: 1, day: 2 }, undefined, 'intermediate')).toEqual([2, 'talk2', { talk2: 2 }]);
      // 最初から始めて、あとで中級を選んだ人
      expect(await from200({ level: 1, day: 2 }, 27, 'intermediate')).toEqual([9, 'talk2', { talk1: 14, talk2: 2 }]);
    });
  });

  it('日付で問題を決めていたころの記録は使わず、1日目から始める', async () => {
    await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-12-01', level: 0, answers: all }));
    expect(await where()).toEqual([0, 'talk1', 1, 0]);
  });
});
