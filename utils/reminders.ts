import { daysBetween, localDate } from './localDate';

/** 時刻は、0時からの分で持つ。 */
export interface ReminderSettings {
  /** 決めた時刻の、学習のお知らせ。 */
  study: boolean;
  studyAt: number;
  /** その日の分がまだのときの、夜のお知らせ。 */
  lastCall: boolean;
}

export const DEFAULT_REMINDERS: ReminderSettings = { study: false, studyAt: 20 * 60, lastCall: false };

const LAST_CALL_AT = 22 * 60;
const LATEST = 23 * 60 + 30;

/** 夜のお知らせの時刻。学習のお知らせが夜おそいときは1時間後にずらし、間がとれなければ null。 */
export const lastCallAt = ({ study, studyAt }: ReminderSettings): number | null => {
  if (!study) return LAST_CALL_AT;
  const at = Math.min(Math.max(LAST_CALL_AT, studyAt + 60), LATEST);
  return at - studyAt >= 30 ? at : null;
};

export const timeLabel = (minutes: number): string =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

/** 何日先まで予約するか。アプリを開くたびに予約し直すので、開かない日が続くと自然に止まる。 */
const STUDY_DAYS = 14;
const LAST_CALL_DAYS = 7;

type Message = readonly [title: string, body: string];

const STUDY_MESSAGES: Message[] = [
  ['韓国語の時間です', '今日の問題が待っています。終わったら、その日はおしまい。'],
  ['毎日ちょっと、韓国語。', '今日も道を1歩、先へ進みましょう。'],
  ['そろそろ、始めませんか？', '今日は何が言えるようになるでしょう。'],
];

const LAST_CALL_MESSAGES: Message[] = [
  ['本当に、今日はやらないんですか？', 'まだ間に合います。今日の問題が残っています。'],
  ['もうすぐ、今日が終わりますよ', 'このまま寝ちゃいますか？ ちょっとだけ、韓国語。'],
  ['まだ、待ってます', '今日の問題が残っています。本当に、やらないんですか？'],
];

export interface PlannedReminder {
  id: string;
  date: Date;
  title: string;
  body: string;
}

/** これから出すお知らせの一覧。今日の分を終えていれば、今日は出さない。 */
export const planReminders = (settings: ReminderSettings, doneToday: boolean, now = new Date()): PlannedReminder[] => {
  const plan = (name: string, minutes: number, days: number, messages: Message[]): PlannedReminder[] =>
    Array.from({ length: days }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 0, minutes);
      const day = localDate(date);
      const [title, body] = messages[daysBetween('2026-01-01', day) % messages.length];
      return { id: `${name}-${day}`, date, title, body };
    }).filter(({ date }, i) => date > now && !(doneToday && i === 0));

  const last = lastCallAt(settings);
  return [
    ...(settings.study ? plan('study', settings.studyAt, STUDY_DAYS, STUDY_MESSAGES) : []),
    ...(settings.lastCall && last !== null ? plan('last-call', last, LAST_CALL_DAYS, LAST_CALL_MESSAGES) : []),
  ];
};
