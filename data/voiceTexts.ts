import { DAILY_STEPS } from '../constants/daily';
import { DAILY_UNITS } from './dailyItems';
import { DAILY_PHRASES } from './dailyPhrases';
import { getDailyQuestions } from './dailyQuestions';

/** 終わりの「.」だけが違う文は、同じ音声を使う。 */
export const voiceKey = (text: string): string => text.replace(/\.$/, '');

/** 「今日の問題」と「今日のひとこと」で読み上げる韓国語。音声ファイルはこの一覧から作る。 */
export const voiceTexts = (): string[] => {
  const texts = DAILY_UNITS.flatMap((days, group) =>
    days.flatMap((_, day) =>
      DAILY_STEPS.flatMap(({ kind }) =>
        getDailyQuestions(kind, group, day).flatMap((q) => {
          if (q.kind === 'order') return q.accepted;
          return q.kind === 'listening' && q.isReply ? [q.ko, q.answer] : [q.ko];
        })
      )
    )
  );
  return [...new Set([...texts, ...DAILY_PHRASES.map(({ ko }) => ko)].map(voiceKey))];
};
