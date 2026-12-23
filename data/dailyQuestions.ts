import { DAILY_STEPS, DailyKind, DailyProgress, QUESTIONS_PER_STEP } from '../constants/daily';
import { Expression, UserLevel } from '../types';
import {
  DAILY_UNITS,
  DailyUnit,
  GRAMMAR_ITEMS,
  GrammarItem,
  LISTENING_ITEMS,
  ListeningItem,
  ORDER_ITEMS,
  OrderItem,
} from './dailyItems';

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
/** プロフィールの学習レベル（初級・中級・上級）に合わせた、はじめの問題群。 */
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

const orderQuestion = ({ id, ja, words, alt = [], decoy }: OrderItem): DailyQuestion => {
  const accepted = [words.join(' '), ...alt];
  const blocks = decoy ? [...words, decoy] : words;
  // はじめから正解の順に並ばないようにする
  let choices = shuffle(blocks, id);
  for (let n = 0; accepted.includes(choices.join(' ')); n++) choices = shuffle(blocks, id + n);
  return { kind: 'order', id, ja, accepted, choices };
};

const listeningQuestion = ({ id, ko, ja, wrong = [], reply }: ListeningItem): DailyQuestion => {
  const answer = reply?.answer ?? ja;
  const choices = shuffle([answer, ...(reply?.wrong ?? wrong)], id);
  return { kind: 'listening', id, ko, ja, answer, isReply: !!reply, choices };
};

const grammarQuestion = ({ id, sentence, hint, answer, wrong, ja, note }: GrammarItem): DailyQuestion => {
  const [before, after] = sentence.split('＿');
  const choices = shuffle([answer, ...wrong], id);
  return { kind: 'grammar', id, ja, note, hint, answer, before, after, ko: before + answer + after, choices };
};

/** 種類に合う問題群から pick で選び、問題の形にする。 */
const build = (kind: DailyKind, pick: <T extends { id: string }>(groups: T[][]) => T[]): DailyQuestion[] => {
  if (kind === 'order') return pick(ORDER_ITEMS).map(orderQuestion);
  if (kind === 'listening') return pick(LISTENING_ITEMS).map(listeningQuestion);
  return pick(GRAMMAR_ITEMS).map(grammarQuestion);
};

const threeOf = <T>(items: T[], day: number): T[] =>
  items.slice(day * QUESTIONS_PER_STEP, (day + 1) * QUESTIONS_PER_STEP);

/** 問題群の day（0から）日目の3問。 */
export const getDailyQuestions = (kind: DailyKind, group: number, day: number): DailyQuestion[] =>
  build(kind, (groups) => threeOf(groups[group], day));

/** これまでの問題をまぜた3問。全部出し終えるまで同じ問題は出ず、一回りするごとに順番を変える。 */
export const getMixedQuestions = (kind: DailyKind, startGroup: number, turn: number): DailyQuestion[] =>
  build(kind, (groups) => {
    const pool = groups.slice(startGroup).flat();
    const days = Math.floor(pool.length / QUESTIONS_PER_STEP);
    return threeOf(shuffle(pool, `${kind}-${Math.floor(turn / days)}`), turn % days);
  });

/** 復習で出し直すとき、番号から問題を探す。 */
export const questionById = (id: string): DailyQuestion | undefined =>
  DAILY_STEPS.flatMap(({ kind }) => build(kind, (groups) => groups.flat().filter((item) => item.id === id)))[0];

type Position = Pick<DailyProgress, 'group' | 'day' | 'startGroup' | 'finishedDays'>;

const isMixed = ({ group }: Position): boolean => group >= DAILY_UNITS.length;

/** 今日出す3問。 */
export const questionsFor = (progress: Position, kind: DailyKind): DailyQuestion[] =>
  isMixed(progress)
    ? getMixedQuestions(kind, progress.startGroup, progress.finishedDays)
    : getDailyQuestions(kind, progress.group, progress.day);

const MIXED_UNIT: DailyUnit = {
  title: 'おさらい',
  canDo: 'これまでの表現を思い出して使える',
  point: 'これまでに出た問題を、まぜて出します。忘れていても、だいじょうぶ。答えを見て思い出しましょう。',
};

/** 今日のテーマ。 */
export const unitFor = (progress: Position): DailyUnit =>
  isMixed(progress) ? MIXED_UNIT : DAILY_UNITS[progress.group][progress.day];

/** 今日の分を終えたあとの、次の位置。まぜて出す間は動かさず、問題群が増えたらその先頭から始まる。 */
export const nextPosition = (progress: Position): Pick<DailyProgress, 'group' | 'day'> => {
  const { group, day } = progress;
  if (isMixed(progress)) return { group, day };
  return day + 1 < DAILY_UNITS[group].length ? { group, day: day + 1 } : { group: group + 1, day: 0 };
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
