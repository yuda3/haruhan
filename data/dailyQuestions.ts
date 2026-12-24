import { CourseId, DAILY_STEPS, DailyKind, DailyProgress, QUESTIONS_PER_STEP } from '../constants/daily';
import { Expression } from '../types';
import { mixable, PathPosition, positionBefore } from '../utils/dailyCourse';
import { COURSES, findCourse } from './courses';
import {
  DailyUnit,
  GRAMMAR_ITEMS,
  GrammarItem,
  LISTENING_ITEMS,
  ListeningItem,
  ORDER_ITEMS,
  OrderItem,
} from './dailyItems';
import { HANGUL_DAYS, HangulItem } from './hangulItems';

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
  | (Base & { kind: 'grammar'; ko: string; answer: string; before: string; after: string; hint?: string })
  /** 聞こえた文字を選ぶ。 */
  | (Base & { kind: 'letter'; ko: string; answer: string })
  /** 文字に合う音を選ぶ。choices は読み上げる言葉。 */
  | (Base & { kind: 'sound'; ko: string; answer: string })
  /** 部品を順に選んで文字を作る。 */
  | (Base & { kind: 'build'; ko: string; parts: string[] });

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

const hangulQuestion = (kind: DailyKind, { id, ko, ja, note, wrong = [], parts = [], decoys = [] }: HangulItem): DailyQuestion => {
  if (kind === 'order') return { kind: 'build', id, ko, ja, note, parts, choices: shuffle([...parts, ...decoys], id) };
  return { kind: kind === 'listening' ? 'letter' : 'sound', id, ko, ja, note, answer: ko, choices: shuffle([ko, ...wrong], id) };
};

const HANGUL_KEY = { listening: 'listen', grammar: 'read', order: 'build' } as const;
/** 会話のコースが使う問題群。 */
const GROUP: Record<Exclude<CourseId, 'hangul'>, number> = { talk1: 0, talk2: 1, talk3: 2, oshi: 3 };

/** コースの全問題。3問ずつが1日分。 */
const allOf = (kind: DailyKind, course: CourseId): DailyQuestion[] => {
  if (course === 'hangul') return HANGUL_DAYS.flatMap((day) => day[HANGUL_KEY[kind]].map((item) => hangulQuestion(kind, item)));
  const group = GROUP[course];
  if (kind === 'order') return ORDER_ITEMS[group].map(orderQuestion);
  if (kind === 'listening') return LISTENING_ITEMS[group].map(listeningQuestion);
  return GRAMMAR_ITEMS[group].map(grammarQuestion);
};

const threeOf = <T>(items: T[], day: number): T[] =>
  items.slice(day * QUESTIONS_PER_STEP, (day + 1) * QUESTIONS_PER_STEP);

/** コースの day（0から）日目の3問。 */
export const getDailyQuestions = (kind: DailyKind, course: CourseId, day: number): DailyQuestion[] =>
  threeOf(allOf(kind, course), day);

/** 終えたコースの問題をまぜた3問。全部出し終えるまで同じ問題は出ず、一回りするごとに順番を変える。 */
export const getMixedQuestions = (kind: DailyKind, courses: CourseId[], turn: number): DailyQuestion[] => {
  const pool = courses.flatMap((course) => allOf(kind, course));
  const days = Math.floor(pool.length / QUESTIONS_PER_STEP);
  return threeOf(shuffle(pool, `${kind}-${Math.floor(turn / days)}`), turn % days);
};

/** 復習で出し直すとき、番号から問題を探す。 */
export const questionById = (id: string): DailyQuestion | undefined =>
  DAILY_STEPS.flatMap(({ kind }) => COURSES.flatMap((course) => allOf(kind, course.id))).find((q) => q.id === id);

/** 今日出す3問。 */
export const questionsFor = (progress: DailyProgress, kind: DailyKind): DailyQuestion[] =>
  progress.course === 'mixed'
    ? getMixedQuestions(kind, mixable(progress), progress.finishedDays)
    : getDailyQuestions(kind, progress.course, progress.days[progress.course] ?? 0);

export const MIXED_UNIT: DailyUnit = {
  title: 'おさらい',
  canDo: 'これまでの表現を思い出して使える',
  point: 'これまでに出た問題を、まぜて出します。忘れていても、だいじょうぶ。答えを見て思い出しましょう。',
};

/** その日のテーマ。 */
export const unitAt = ({ course, day }: PathPosition): DailyUnit =>
  course === 'mixed' ? MIXED_UNIT : findCourse(course)!.units[day];

/** 今日のテーマ。 */
export const unitFor = (progress: DailyProgress): DailyUnit => unitAt(positionBefore(progress));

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
