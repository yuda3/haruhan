/** 「今日の3問」。この順に解き、3つ終われば今日はおしまい。 */
export const DAILY_STEPS = [
  { kind: 'order', title: '文のならべかえ', description: '単語を正しい順に' },
  { kind: 'listening', title: '聞きとり', description: '音声を聞いてえらぶ' },
  { kind: 'grammar', title: '文法の穴うめ', description: 'ぴったりの助詞は？' },
] as const;

export type DailyKind = (typeof DAILY_STEPS)[number]['kind'];
