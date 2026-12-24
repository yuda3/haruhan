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

const spokenIn = (courses: typeof COURSES): string[] =>
  courses.flatMap(({ id, units }) =>
    units.flatMap((_, day) => DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, id, day).flatMap(spoken)))
  );
const unique = (texts: string[]): string[] => [...new Set(texts.map(voiceKey))];

/** 「ハングルを読む」コースで読み上げる言葉。習う順。 */
export const hangulTexts = (): string[] =>
  unique([...HANGUL_DAYS.flatMap((day) => day.letters.map(({ sound }) => sound)), ...spokenIn(COURSES.filter(({ id }) => id === 'hangul'))]);

/** 会話とテーマの問題、「今日のひとこと」で読み上げる韓国語。 */
export const talkTexts = (): string[] =>
  unique([
    ...spokenIn(COURSES.filter(({ id }) => id !== 'hangul')),
    ...DAILY_PHRASES.map(({ ko }) => ko),
    ...quizQuestions.flatMap((q) => quizExpression(q).speech ?? []),
  ]);

/** アプリが読み上げる韓国語のすべて。音声ファイルはこの一覧から作る。 */
export const voiceTexts = (): string[] => [...new Set([...hangulTexts(), ...talkTexts()])];
