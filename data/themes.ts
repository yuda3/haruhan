import { IconName } from '../components/Icon';
import { TintId } from '../constants/appearance';
import { CategoryProgress, QuizCategory } from '../types';

export interface Theme {
  /** 学習の記録に保存しているので、変えない。 */
  id: QuizCategory;
  title: string;
  note: string;
  icon: IconName;
  tint: TintId;
  /** はじめは閉じていて、UNLOCK をみたすと開く。 */
  locked?: boolean;
}

/** 「練習」に並べるテーマ。 */
export const THEMES: Theme[] = [
  { id: 'basic', title: '基本フレーズ', note: 'あいさつや、よく使う表現', icon: 'bubble', tint: 'mint' },
  { id: 'idiom', title: '慣用句・ことわざ', note: '体の言葉やことわざ、四字熟語', icon: 'book', tint: 'coral' },
  { id: 'travel_daily', title: '旅行・お店', note: '旅行、買い物、困ったときの表現', icon: 'bag', tint: 'butter' },
  { id: 'vlive', title: 'ライブ配信', note: '配信でよく聞く表現', icon: 'play', tint: 'sky' },
  { id: 'kpop_gratitude', title: '感謝を伝える', note: 'アイドルに感謝を伝える表現', icon: 'gift', tint: 'lavender' },
  { id: 'reactions', title: 'リアクション', note: '配信やSNSでの反応', icon: 'smile', tint: 'coral' },
  { id: 'fanLetter', title: 'ファンレター', note: '気持ちを手紙で伝える表現', icon: 'mail', tint: 'lavender' },
  { id: 'sns', title: 'SNS', note: 'SNSで使える表現', icon: 'heart', tint: 'coral', locked: true },
  { id: 'concert', title: 'コンサート', note: 'コンサートで使える表現', icon: 'mic', tint: 'butter', locked: true },
  { id: 'slang', title: 'スラング', note: 'ファンがよく使う言葉', icon: 'flame', tint: 'mint', locked: true },
  { id: 'kpopTerms', title: 'K-POP用語', note: 'K-POPでよく使う用語', icon: 'book', tint: 'sky', locked: true },
];

export const findTheme = (id: QuizCategory): Theme | undefined => THEMES.find((t) => t.id === id);

/** このテーマをこの回数とくと、閉じているテーマが開く。点数は問わない。 */
export const UNLOCK: { theme: QuizCategory; times: number } = { theme: 'fanLetter', times: 2 };

/** 閉じているテーマが開くまでの残りの回数。0なら開いている。 */
export const timesToUnlock = (progress: CategoryProgress[]): number =>
  Math.max(UNLOCK.times - (progress.find((p) => p.category === UNLOCK.theme)?.completedQuizzes ?? 0), 0);
