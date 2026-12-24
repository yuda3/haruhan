/** 「今日の問題」。聞く→文法→文を作る、の順に同じテーマに3回ふれる。3種類が終われば今日はおしまい。 */
export const DAILY_STEPS = [
  { kind: 'listening', title: '聞きとり', description: '聞いてえらぶ' },
  { kind: 'grammar', title: '文法の穴うめ', description: 'ぴったりの言葉は？' },
  { kind: 'order', title: '文のならべかえ', description: '単語を正しい順に' },
] as const;

export type DailyKind = (typeof DAILY_STEPS)[number]['kind'];

/** ハングルを読むコースでの、3種類の見せ方。 */
const HANGUL_STEPS: Record<DailyKind, { title: string; description: string }> = {
  listening: { title: '聞きとり', description: '聞いてえらぶ' },
  grammar: { title: '文字を読む', description: '合う音をえらぶ' },
  order: { title: '文字を作る', description: '部品を組み立てる' },
};

export const stepLabel = (kind: DailyKind, course: CourseKey): { title: string; description: string } =>
  course === 'hangul' ? HANGUL_STEPS[kind] : DAILY_STEPS.find((s) => s.kind === kind)!;

export type CourseId = 'hangul' | 'talk1' | 'talk2' | 'talk3' | 'oshi';
/** mixed は、終えたコースの問題をまぜて出す「おさらい」。 */
export type CourseKey = CourseId | 'mixed';

/** 1種類あたりの問題数。 */
export const QUESTIONS_PER_STEP = 3;

/** 進み具合。日付ではなく、終えた日数で進む。 */
export interface DailyProgress {
  /** 最後に開いた、または答えた日（端末の現地日付）。 */
  date: string;
  /** 今日より前に終えた日数。レベルはここから計算する。減ることはない。 */
  finishedDays: number;
  /** 今日のコース。 */
  course: CourseKey;
  /** コースごとの、今日より前に終えた日数。コースの日数と同じなら、そのコースは終わり。 */
  days: Partial<Record<CourseId, number>>;
  /** 寄り道コースを終えたら戻るコース。 */
  back?: CourseKey;
  /** 今日の分を終えたあとに選んだ、明日からのコース。 */
  next?: CourseKey;
  /** 途中でほかのコースに変えたときの、それまでの答え。 */
  kept?: Partial<Record<CourseId, DailyProgress['answers']>>;
  /** 種類ごとの、答えた順の正誤。 */
  answers: Record<DailyKind, boolean[]>;
}

export const isDayDone = ({ answers }: Pick<DailyProgress, 'answers'>): boolean =>
  DAILY_STEPS.every(({ kind }) => answers[kind].length >= QUESTIONS_PER_STEP);

/**
 * レベルが上がる速さ。はじめは1日で1つ上がり、perStep レベルごとに1日ずつ長くかかる。maxDays 日で頭打ち。
 * Lv.1〜9 は1日、Lv.10〜19 は2日、…、Lv.90 からはずっと10日。
 */
export const LEVEL_PACE = { perStep: 10, maxDays: 10 };

export const daysForLevel = (level: number): number =>
  Math.min(Math.floor(level / LEVEL_PACE.perStep) + 1, LEVEL_PACE.maxDays);

export interface LevelStatus {
  level: number;
  /** 次のレベルまでの残り日数。 */
  daysLeft: number;
  /** 次のレベルまでの進み具合。0以上1未満。 */
  ratio: number;
}

/** 正答率は関係なく、終えた日数だけで決まる。 */
export const levelAt = (finishedDays: number, today = 0): LevelStatus => {
  let level = 1;
  let rest = finishedDays;
  for (; rest >= daysForLevel(level); level++) rest -= daysForLevel(level);
  const need = daysForLevel(level);
  return { level, daysLeft: need - rest, ratio: (rest + today) / need };
};

/** 今のレベル。今日の分を終えたら1日と数え、途中なら解いた数だけ棒を進める。 */
export const levelOf = (progress: Pick<DailyProgress, 'finishedDays' | 'answers'>): LevelStatus => {
  if (isDayDone(progress)) return levelAt(progress.finishedDays + 1);
  const solved = DAILY_STEPS.reduce((sum, { kind }) => sum + progress.answers[kind].length, 0);
  return levelAt(progress.finishedDays, solved / (DAILY_STEPS.length * QUESTIONS_PER_STEP));
};

/** 今日の分を終えて、レベルが上がったか。 */
export const leveledUp = (progress: Pick<DailyProgress, 'finishedDays' | 'answers'>): boolean =>
  isDayDone(progress) && levelOf(progress).level > levelAt(progress.finishedDays).level;
