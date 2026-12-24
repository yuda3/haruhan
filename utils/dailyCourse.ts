import { CourseId, CourseKey, DailyProgress, isDayDone } from '../constants/daily';
import { COURSES, findCourse } from '../data/courses';
import { UserLevel } from '../types';

const LEVELS: UserLevel[] = ['beginner', 'intermediate', 'advanced'];
/** 以前のバージョンでユーザーが選んだ学習レベル（初級・中級・上級）の番号。 */
export const levelIndex = (level?: UserLevel): number => Math.max(LEVELS.indexOf(level ?? 'beginner'), 0);
/** 記録がない人の、はじめのコース。 */
export const COURSE_BY_LEVEL: CourseId[] = ['talk1', 'talk2', 'talk3'];

const noAnswers = (): DailyProgress['answers'] => ({ order: [], listening: [], grammar: [] });

export const startDaily = (course: CourseId, date: string): DailyProgress => ({
  date,
  finishedDays: 0,
  course,
  days: {},
  answers: noAnswers(),
});

const isSide = (key: CourseKey): boolean => !!findCourse(key)?.side;
const lengthOf = (id: CourseId): number => findCourse(id)!.units.length;

/** 今日の分も入れた、終えた日数。 */
export const doneDays = (progress: DailyProgress, id: CourseId): number =>
  (progress.days[id] ?? 0) + (progress.course === id && isDayDone(progress) ? 1 : 0);

export const isFinished = (progress: DailyProgress, id: CourseId): boolean => doneDays(progress, id) >= lengthOf(id);

/** 「おさらい」でまぜるコース。文字を読むコースは、問題の形が違うので入れない。 */
export const mixable = ({ days }: Pick<DailyProgress, 'days'>): CourseId[] =>
  COURSES.filter(({ id, units }) => id !== 'hangul' && (days[id] ?? 0) >= units.length).map(({ id }) => id);

/** コースを終えたあとの行き先。道のとおりに次の終えていないコースへ、なければ「おさらい」へ。 */
const afterCourse = (progress: DailyProgress, key: CourseKey): CourseKey => {
  if (key === 'mixed') return key;
  if (isSide(key)) {
    const back = progress.back ?? 'talk1';
    return back !== 'mixed' && isFinished(progress, back) ? afterCourse(progress, back) : back;
  }
  const from = COURSES.findIndex(({ id }) => id === key);
  return COURSES.slice(from + 1).find(({ id, side }) => !side && !isFinished(progress, id))?.id ?? 'mixed';
};

/** コースを変える。今日の途中の答えは、戻ってきたときのために取っておく。 */
const switchTo = (progress: DailyProgress, course: CourseKey): DailyProgress => {
  const kept = { ...progress.kept };
  // おさらいの問題は日ごとに変わるので、答えを取っておけない
  if (progress.course !== 'mixed' && Object.values(progress.answers).some((a) => a.length > 0)) {
    kept[progress.course] = progress.answers;
  }
  const answers = (course !== 'mixed' && kept[course]) || noAnswers();
  if (course !== 'mixed') delete kept[course];
  const back = !isSide(course) ? undefined : isSide(progress.course) ? progress.back : progress.course;
  return { ...progress, course, back, next: undefined, kept, answers };
};

/** 今日の分を終えていれば、次の日の分へ進める。 */
const advance = (progress: DailyProgress): DailyProgress => {
  const { course, days, next } = progress;
  const base: DailyProgress = {
    ...progress,
    days: course === 'mixed' ? days : { ...days, [course]: (days[course] ?? 0) + 1 },
    finishedDays: progress.finishedDays + 1,
    next: undefined,
    answers: noAnswers(),
  };
  const following = next ?? (course === 'mixed' || !isFinished(base, course) ? course : afterCourse(base, course));
  return following === course ? base : switchTo(base, following);
};

/** 開いた日の分にする。休んだり途中でやめたりした日は、同じところから。 */
export const openDay = (progress: DailyProgress, date: string): DailyProgress =>
  progress.date === date || !isDayDone(progress) ? { ...progress, date } : { ...advance(progress), date };

/** コースを選ぶ。今日の分を終えていたら、明日から変わる。 */
export const chooseCourse = (progress: DailyProgress, course: CourseKey): DailyProgress => {
  if (course === progress.course) return { ...progress, next: undefined };
  return isDayDone(progress) ? { ...progress, next: course } : switchTo(progress, course);
};

export interface PathPosition {
  course: CourseKey;
  day: number;
}

/** 今日の分を解いているときに立っているところ。 */
export const positionBefore = ({ course, days }: DailyProgress): PathPosition => ({
  course,
  day: course === 'mixed' ? 0 : days[course] ?? 0,
});

/** 道の上でキャラクターが立つところ。今日の分を終えたら、明日のところ。 */
export const positionOf = (progress: DailyProgress): PathPosition =>
  positionBefore(isDayDone(progress) ? advance(progress) : progress);
