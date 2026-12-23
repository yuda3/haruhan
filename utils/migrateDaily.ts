import { DAILY_STEPS, DailyProgress, QUESTIONS_PER_STEP } from '../constants/daily';
import { LearningStats } from '../types';

/** 2.0.0 の「今日の問題」の記録。どの問題群も7日で、3つを終えると次の周として最初に戻った。 */
export interface DailyRecord200 {
  date: string;
  level: number;
  day: number;
  round: number;
  answers: DailyProgress['answers'];
}

const DAYS = 7;
const GROUPS = 3;

/**
 * 2.0.0 の記録を、解いていた問題群と日はそのままに読みかえる。
 * どの問題群から始めたかは残っていないので、終えた日数は学習記録から数える。
 * 「今日の問題」は1種類を終えるごとに、カテゴリーなしで1回と記録されていた。
 */
export const fromVersion200 = (
  { date, level, day, round, answers }: DailyRecord200,
  startGroup: number,
  stats: LearningStats | null
): DailyProgress => {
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
