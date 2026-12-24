import { DAILY_STEPS } from '../constants/daily';
import { COURSES } from './courses';
import { DAILY_PHRASES } from './dailyPhrases';
import { DailyQuestion, getDailyQuestions } from './dailyQuestions';
import { HANGUL_DAYS } from './hangulItems';
import { quizExpression } from '../utils/quizExpression';
import { quizQuestions } from './quizzes';

/** 終わりの「.」だけが違う文は、同じ音声を使う。 */
export const voiceKey = (text: string): string => text.replace(/\.$/, '');

const spoken = (q: DailyQuestion): string[] => {
  if (q.kind === 'order') return q.accepted;
  if (q.kind === 'sound') return q.choices;
  return q.kind === 'listening' && q.isReply ? [q.ko, q.answer] : [q.ko];
};

/** 「今日の問題」「今日のひとこと」と、テーマの問題の答えで読み上げる韓国語。音声ファイルはこの一覧から作る。 */
export const voiceTexts = (): string[] => {
  const daily = COURSES.flatMap(({ id, units }) =>
    units.flatMap((_, day) => DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, id, day).flatMap(spoken)))
  );
  const letters = HANGUL_DAYS.flatMap((day) => day.letters.map(({ sound }) => sound));
  const themes = quizQuestions.flatMap((q) => quizExpression(q).speech ?? []);
  return [...new Set([...daily, ...letters, ...DAILY_PHRASES.map(({ ko }) => ko), ...themes].map(voiceKey))];
};
