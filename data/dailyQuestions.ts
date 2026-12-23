import { DailyKind, QUESTIONS_PER_STEP } from '../constants/daily';
import { Expression, UserLevel } from '../types';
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
  /** isReply なら、意味ではなく合う返事（韓国語）を選ぶ。 */
  | (Base & { kind: 'listening'; ko: string; answer: string; isReply: boolean })
  | (Base & { kind: 'grammar'; ko: string; answer: string; before: string; after: string; hint?: string });

const LEVELS: UserLevel[] = ['beginner', 'intermediate', 'advanced'];
/** コースを始めるレベル。始めたあとは、7日ごとに自動で上がる。 */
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

/** day（0〜6）日目の3問。 */
const pick = <T>(items: T[], day: number): T[] => items.slice(day * QUESTIONS_PER_STEP, (day + 1) * QUESTIONS_PER_STEP);

export const getDailyQuestions = (kind: DailyKind, level: number, day: number): DailyQuestion[] => {
  if (kind === 'order') {
    return pick(ORDER_ITEMS[level], day).map(({ id, ja, words, alt = [], decoy }) => {
      const accepted = [words.join(' '), ...alt];
      const blocks = decoy ? [...words, decoy] : words;
      // はじめから正解の順に並ばないようにする
      let choices = shuffle(blocks, id);
      for (let n = 0; accepted.includes(choices.join(' ')); n++) choices = shuffle(blocks, id + n);
      return { kind, id, ja, accepted, choices };
    });
  }
  if (kind === 'listening') {
    return pick(LISTENING_ITEMS[level], day).map(({ id, ko, ja, wrong = [], reply }) => {
      const answer = reply?.answer ?? ja;
      return { kind, id, ko, ja, answer, isReply: !!reply, choices: shuffle([answer, ...(reply?.wrong ?? wrong)], id) };
    });
  }
  return pick(GRAMMAR_ITEMS[level], day).map(({ id, sentence, hint, answer, wrong, ja, note }) => {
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
      choices: shuffle([answer, ...wrong], id),
    };
  });
};

/** 結果画面で読み返すための形にする。 */
export const toExpression = (q: DailyQuestion): Expression => {
  if (q.kind === 'order') {
    const [text, ...others] = q.accepted;
    const note = others.length > 0 ? `「${others.join('」「')}」の順でも正解です。` : undefined;
    return { text, meaning: q.ja, note, speech: text };
  }
  const note = q.kind === 'listening' && q.isReply ? `合う返事は「${q.answer}」` : q.note;
  return { text: q.ko, meaning: q.ja, note, speech: q.ko };
};
