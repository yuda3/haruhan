/** 「今日の問題」。聞く→文法→文を作る、の順に同じテーマに3回ふれる。3種類が終われば今日はおしまい。 */
export const DAILY_STEPS = [
  { kind: 'listening', title: '聞きとり', description: '聞いてえらぶ' },
  { kind: 'grammar', title: '文法の穴うめ', description: 'ぴったりの言葉は？' },
  { kind: 'order', title: '文のならべかえ', description: '単語を正しい順に' },
] as const;

export type DailyKind = (typeof DAILY_STEPS)[number]['kind'];

/** 1種類あたりの問題数。 */
export const QUESTIONS_PER_STEP = 3;

/** 7日コースのどこにいるか。日付ではなく、終えた日数で進む。 */
export interface DailyProgress {
  /** 最後に開いた、または答えた日（端末の現地日付）。 */
  date: string;
  /** 0〜2。 */
  level: number;
  /** レベルの中の何日目か。0〜6。 */
  day: number;
  /** 何周目か。レベル3を終えると、2周目（復習）としてレベル1に戻る。 */
  round: number;
  /** 種類ごとの、答えた順の正誤。 */
  answers: Record<DailyKind, boolean[]>;
}

export const isDayDone = ({ answers }: Pick<DailyProgress, 'answers'>): boolean =>
  DAILY_STEPS.every(({ kind }) => answers[kind].length >= QUESTIONS_PER_STEP);

/** 例: レベル1・1日目。2周目からは「2周目・」がつく。 */
export const dayLabel = ({ level, day, round }: Pick<DailyProgress, 'level' | 'day' | 'round'>): string =>
  `${round > 1 ? `${round}周目・` : ''}レベル${level + 1}・${day + 1}日目`;
