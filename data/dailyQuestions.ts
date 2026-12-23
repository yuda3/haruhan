import { DailyKind, QUESTIONS_PER_STEP } from '../constants/daily';
import { UserLevel } from '../types';
import { daysBetween } from '../utils/localDate';
import { GRAMMAR_ITEMS, LISTENING_ITEMS, ORDER_ITEMS } from './dailyItems';

interface Base {
  id: string;
  ja: string;
  /** 選択肢、または並べるブロック。出す順。 */
  choices: string[];
  note?: string;
}

export type DailyQuestion =
  | (Base & { kind: 'order'; accepted: string[] })
  | (Base & { kind: 'listening'; ko: string; answer: string })
  | (Base & { kind: 'grammar'; ko: string; answer: string; before: string; after: string; hint?: string });

const LEVELS: UserLevel[] = ['beginner', 'intermediate', 'advanced'];
export const dailyLevel = (level?: UserLevel): number => Math.max(LEVELS.indexOf(level ?? 'beginner'), 0);

/** 同じ seed なら同じ順。アプリを開き直しても選択肢が動かないようにする。 */
const shuffle = <T>(items: T[], seed: string): T[] => {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822519) + 1;
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** 毎日3問ずつ進み、最後まで行くと最初に戻る。 */
const pick = <T>(items: T[], date: string): T[] => {
  const start = daysBetween('2026-01-01', date) * QUESTIONS_PER_STEP;
  return Array.from({ length: QUESTIONS_PER_STEP }, (_, i) => items[(start + i) % items.length]);
};

export const getDailyQuestions = (kind: DailyKind, level: number, date: string): DailyQuestion[] => {
  if (kind === 'order') {
    return pick(ORDER_ITEMS[level], date).map(({ id, ja, words, alt = [], decoy }) => {
      const accepted = [words.join(' '), ...alt];
      const blocks = decoy ? [...words, decoy] : words;
      // はじめから正解の順に並ばないようにする
      let choices = shuffle(blocks, id + date);
      for (let n = 0; accepted.includes(choices.join(' ')); n++) choices = shuffle(blocks, id + date + n);
      return { kind, id, ja, accepted, choices };
    });
  }
  if (kind === 'listening') {
    const items = LISTENING_ITEMS[level];
    return pick(items, date).map((item) => {
      const others = shuffle(items.filter((i) => i.id !== item.id), item.id + date).slice(0, 2);
      return {
        kind,
        id: item.id,
        ko: item.ko,
        ja: item.ja,
        answer: item.ja,
        choices: shuffle([item, ...others].map((i) => i.ja), date + item.id),
      };
    });
  }
  return pick(GRAMMAR_ITEMS[level], date).map(({ id, sentence, hint, answer, wrong, ja, note }) => {
    const [before, after] = sentence.split('＿');
    return {
      kind,
      id,
      ja,
      note,
      hint,
      answer,
      before,
      after,
      ko: before + answer + after,
      choices: shuffle([answer, ...wrong], date + id),
    };
  });
};
