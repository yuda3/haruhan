import { DEFAULT_REMINDERS, lastCallAt, planReminders, ReminderSettings, timeLabel } from '../../utils/reminders';
import { localDate } from '../../utils/localDate';

const both: ReminderSettings = { study: true, studyAt: 20 * 60 + 5, lastCall: true };
const noon = new Date(2026, 11, 25, 12, 0);
const times = (settings: ReminderSettings, done: boolean, now = noon) =>
  planReminders(settings, done, now).map(({ id, date }) => `${id} ${timeLabel(date.getHours() * 60 + date.getMinutes())}`);

it('学習は決めた時刻に14日先まで、夜は22時に7日先まで予約する', () => {
  const plan = times(both, false);
  expect(plan).toHaveLength(21);
  expect(plan.slice(0, 2)).toEqual(['study-2026-12-25 20:05', 'study-2026-12-26 20:05']);
  expect(plan[13]).toBe('study-2027-01-07 20:05');
  expect(plan[14]).toBe('last-call-2026-12-25 22:00');
  // iOS が一度に覚えられるのは64件まで
  expect(new Set(plan.map((p) => p.split(' ')[0])).size).toBe(21);
});

it('今日の分を終えたら、今日は出さず明日から出す', () => {
  const plan = planReminders(both, true, noon);
  expect(plan).toHaveLength(19);
  expect(plan.every(({ date }) => localDate(date) > '2026-12-25')).toBe(true);
});

it('過ぎた時刻の分は予約しない', () => {
  const plan = times(both, false, new Date(2026, 11, 25, 21, 0));
  expect(plan[0]).toBe('study-2026-12-26 20:05');
  expect(plan).toContain('last-call-2026-12-25 22:00');
});

it('オフにした方は出さない', () => {
  expect(times(DEFAULT_REMINDERS, false)).toEqual([]);
  expect(times({ ...both, study: false }, false)).toHaveLength(7);
  expect(times({ ...both, lastCall: false }, false)).toHaveLength(14);
});

it('学習の時刻がおそいときは、夜のお知らせを後にずらすか、出さない', () => {
  const at = (h: number, m = 0) => lastCallAt({ ...both, studyAt: h * 60 + m });
  expect([at(7), at(21), at(21, 45), at(23), at(23, 5)]).toEqual([1320, 1320, 1365, 1410, null]);
  expect(lastCallAt({ ...both, study: false, studyAt: 23 * 60 + 30 })).toBe(1320);
});

it('続けて同じ文にならない', () => {
  const titles = planReminders(both, false, noon).map(({ title }) => title);
  titles.forEach((title, i) => expect(title).not.toBe(titles[i + 1]));
});
