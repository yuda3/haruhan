/** 「今日の問題」。この順に解き、3種類が終われば今日はおしまい。 */
export const DAILY_STEPS = [
  { kind: 'order', title: '文のならべかえ', description: '単語を正しい順に' },
  { kind: 'listening', title: '聞きとり', description: '音声を聞いてえらぶ' },
  { kind: 'grammar', title: '文法の穴うめ', description: 'ぴったりの言葉は？' },
] as const;

export type DailyKind = (typeof DAILY_STEPS)[number]['kind'];

/** 1種類あたりの問題数。 */
export const QUESTIONS_PER_STEP = 3;

export interface DailyProgress {
  /** 端末の現地日付。 */
  date: string;
  /** 0〜2。その日の途中でレベルを変えても、問題は入れ替えない。 */
  level: number;
  /** 種類ごとの、答えた順の正誤。 */
  answers: Record<DailyKind, boolean[]>;
}
