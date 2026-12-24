import { CourseId, CourseKey } from '../constants/daily';
import { DAILY_UNITS, DailyUnit } from './dailyItems';
import { HANGUL_DAYS } from './hangulItems';

export interface Course {
  id: CourseId;
  title: string;
  /** 画面の上に並べる短い名前。 */
  short: string;
  description: string;
  /** 丸の中に出す文字。 */
  mark: string;
  units: DailyUnit[];
  /** 道の途中ではなく、好きなときに選ぶ「寄り道コース」。 */
  side?: boolean;
}

/** 学習の道。side でないコースは、この順に進む。 */
export const COURSES: Course[] = [
  { id: 'hangul', title: 'ハングルを読む', short: 'ハングル', mark: '가', description: '文字の読み方と組み立て方', units: HANGUL_DAYS },
  { id: 'talk1', title: 'はじめの会話', short: '会話1', mark: '1', description: '自己紹介、注文、時間', units: DAILY_UNITS[0] },
  { id: 'talk2', title: '会話をひろげる', short: '会話2', mark: '2', description: 'お願い、理由、約束', units: DAILY_UNITS[1] },
  { id: 'talk3', title: '自然に話す', short: '会話3', mark: '3', description: '聞いた話、断り方、敬語', units: DAILY_UNITS[2] },
  { id: 'oshi', title: '推し活の韓国語', short: '推し活', mark: '♥', description: 'ライブや手紙で使う言葉', units: DAILY_UNITS[3], side: true },
];

export const findCourse = (key: CourseKey): Course | undefined => COURSES.find(({ id }) => id === key);
