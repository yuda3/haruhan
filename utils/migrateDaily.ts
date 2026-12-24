import { CourseId, DAILY_STEPS, DailyProgress, QUESTIONS_PER_STEP } from '../constants/daily';
import { LearningStats } from '../types';

/** 2.0.0 の「今日の問題」の記録。どの問題群も7日で、3つを終えると次の周として最初に戻った。 */
interface DailyRecord200 {
  date: string;
  level: number;
  day: number;
  round: number;
  answers: DailyProgress['answers'];
}

/** 2.1.0 の記録。group は問題群の番号で、GROUPS 以上なら全部終えて、まぜて出していた。 */
interface DailyRecord210 {
  date: string;
  finishedDays: number;
  group: number;
  day: number;
  /** はじめた問題群。 */
  startGroup: number;
  answers: DailyProgress['answers'];
}

const DAYS = 7;
const GROUPS = 3;

/**
 * 2.0.0 の記録を、解いていた問題群と日はそのままに読みかえる。
 * どの問題群から始めたかは残っていないので、終えた日数は学習記録から数える。
 * 「今日の問題」は1種類を終えるごとに、カテゴリーなしで1回と記録されていた。
 */
const fromVersion200 = (
  { date, level, day, round, answers }: DailyRecord200,
  startGroup: number,
  stats: LearningStats | null
): DailyRecord210 => {
  const fromFirst = ((round - 1) * GROUPS + level) * DAYS + day;
  const fromStart = fromFirst - Math.min(startGroup, round > 1 ? startGroup : level) * DAYS;
  const byCategory = Object.values(stats?.categoryStats ?? {}).reduce((sum, c) => sum + (c?.quizzesTaken ?? 0), 0);
  const today = DAILY_STEPS.filter(({ kind }) => answers[kind].length >= QUESTIONS_PER_STEP).length;
  const counted = Math.floor(((stats?.totalQuizzesTaken ?? 0) - byCategory - today) / DAILY_STEPS.length);
  // 学習記録が欠けていても、位置から考えられる範囲に収める
  const finishedDays = Math.min(Math.max(counted, fromStart), fromFirst);
  return {
    date,
    finishedDays,
    group: level,
    day,
    startGroup: round > 1 ? 0 : Math.round((fromFirst - finishedDays) / DAYS),
    answers,
  };
};

/** 2.1.0 の問題群と、そのときの日数。 */
const COURSES_210: [CourseId, number][] = [['talk1', 14], ['talk2', 7], ['talk3', 7]];

/** 2.1.0 の記録を、コースごとの進み具合に読みかえる。 */
const fromVersion210 = ({ date, finishedDays, group, day, startGroup, answers }: DailyRecord210): DailyProgress => {
  const days: DailyProgress['days'] = {};
  COURSES_210.forEach(([id, length], i) => {
    if (i >= startGroup && i < group) days[id] = length;
    if (i === group) days[id] = day;
  });
  return { date, finishedDays, course: COURSES_210[group]?.[0] ?? 'mixed', days, answers };
};

/** 保存されている記録を、いまの形にする。使える記録がなければ null。 */
export const toCurrentDaily = async (
  record: any,
  startGroup: () => Promise<number>,
  stats: () => Promise<LearningStats | null>
): Promise<DailyProgress | null> => {
  if (record?.days) return record;
  // day がないのは、日付で問題を決めていたころの記録
  if (typeof record?.day !== 'number') return null;
  if (typeof record.finishedDays === 'number') return fromVersion210(record);
  return fromVersion210(fromVersion200(record, await startGroup(), await stats()));
};
