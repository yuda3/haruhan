import { localDate } from './localDate';

/** 「今日の問題」でまちがえた問題を、もう一度出すきまり。 */
export const REVIEW_RULES = {
  /** まちがえてから、最初に出すまでの日数。 */
  firstAfter: 1,
  /** 最初の復習で正解してから、もう一度出すまでの日数。 */
  secondAfter: 7,
  /** 1日に出す数。あふれた分は次の日にまわす。 */
  perDay: 5,
};

export interface ReviewItem {
  id: string;
  /** この日から出す（端末の現地日付）。 */
  due: string;
  /** 1なら最初の復習、2なら最後の復習。 */
  stage: 1 | 2;
}

export interface DailyReview {
  /** queue を決めた日。 */
  date: string;
  /** 出すのを待っている問題。 */
  items: ReviewItem[];
  /** 今日出す問題。その日のうちは変えない。 */
  queue: string[];
  /** queue の順の正誤。 */
  answers: boolean[];
}

const addDays = (date: string, days: number): string => {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days));
};

/** その日の分を用意する。日付が変わっていれば、待っている中から古い順に選び直す。 */
export const openReview = (
  saved: DailyReview | null,
  today: string,
  exists: (id: string) => boolean
): DailyReview => {
  if (saved?.date === today) return saved;
  // アップデートでなくなった問題は出せない
  const items = (saved?.items ?? []).filter(({ id }) => exists(id));
  const queue = items
    .filter(({ due }) => due <= today)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, REVIEW_RULES.perDay)
    .map(({ id }) => id);
  return { date: today, items, queue, answers: [] };
};

/** 明日出る数。今日の分を解き終えたあとに見せる。 */
export const countTomorrow = ({ items, date }: DailyReview): number =>
  Math.min(items.filter(({ due }) => due <= addDays(date, 1)).length, REVIEW_RULES.perDay);

const schedule = (review: DailyReview, id: string, next: ReviewItem | null): DailyReview => {
  const others = review.items.filter((item) => item.id !== id);
  return { ...review, items: next ? [...others, next] : others };
};

/** まちがえた問題を、次の日から出す。すでに待っていれば、はじめからやり直す。 */
export const addMissed = (review: DailyReview, id: string, today: string): DailyReview =>
  schedule(review, id, { id, stage: 1, due: addDays(today, REVIEW_RULES.firstAfter) });

/** 今日の次の1問に答える。正解なら1週間後にもう一度、それも正解なら終わり。まちがえたら次の日からやり直す。 */
export const answerReview = (review: DailyReview, correct: boolean, today: string): DailyReview => {
  const id = review.queue[review.answers.length];
  const answered = { ...review, answers: [...review.answers, correct] };
  if (!correct) return addMissed(answered, id, today);
  const stage = review.items.find((item) => item.id === id)?.stage;
  return schedule(
    answered,
    id,
    stage === 1 ? { id, stage: 2, due: addDays(today, REVIEW_RULES.secondAfter) } : null
  );
};
