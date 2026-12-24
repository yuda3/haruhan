import { Question, QuizCategory, QuizResult } from '../../types';
import { basicQuestions } from './basic';
import { idiomQuestions } from './idiom';
import { gratitudeQuestions } from './gratitude';
import { dailyQuestions } from './daily';
import { numbersQuestions } from './numbers';
import { travelQuestions } from './travel';
import { shoppingQuestions } from './shopping';
import { restaurantQuestions } from './restaurant';
import { emergencyQuestions } from './emergency';
import {
  vliveQuestions,
  kpopGratitudeQuestions,
  reactionsQuestions,
  fanLetterQuestions,
  snsQuestions,
  concertQuestions,
  slangQuestions,
  kpopTermsQuestions,
} from './kpop';

export const quizQuestions: Question[] = [
  ...basicQuestions,
  ...idiomQuestions,
  ...gratitudeQuestions,
  ...dailyQuestions,
  ...numbersQuestions,
  ...travelQuestions,
  ...shoppingQuestions,
  ...restaurantQuestions,
  ...emergencyQuestions,
  ...vliveQuestions,
  ...kpopGratitudeQuestions,
  ...reactionsQuestions,
  ...fanLetterQuestions,
  ...snsQuestions,
  ...concertQuestions,
  ...slangQuestions,
  ...kpopTermsQuestions,
];

/** 「旅行・お店」にまとめているカテゴリ。 */
const TRAVEL_DAILY: QuizCategory[] = ['gratitude', 'daily', 'numbers', 'travel', 'shopping', 'restaurant', 'emergency'];

export const questionsInTheme = (theme: QuizCategory): Question[] =>
  quizQuestions.filter(({ category }) => (theme === 'travel_daily' ? TRAVEL_DAILY.includes(category) : category === theme));

/** 問題を見分ける名前。id だけだと、ほかのカテゴリの問題と重なる。 */
export const questionKey = ({ category, id }: Pick<Question, 'category' | 'id'>): string => `${category}:${id}`;

const BY_KEY = new Map(quizQuestions.map((q) => [questionKey(q), q]));
export const questionByKey = (key: string): Question | undefined => BY_KEY.get(key);

const shuffle = <T,>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/** count 問を選び、選択肢の順もまぜる。 */
export const pickQuestions = (questions: Question[], count: number): Question[] =>
  shuffle(questions)
    .slice(0, count)
    .map((q) => {
      const options = shuffle(q.options);
      return { ...q, options, correctAnswer: options.indexOf(q.options[q.correctAnswer]) };
    });

/**
 * 2.1.0までの結果から、まちがえたままの問題を取り出す。
 * 当時は id だけを残し、全テーマから出した問題も「basic」に入れていた。
 * そのため basic は、id がほかと重ならない問題だけを引き継ぐ（結果そのものは消さない）。
 */
export const missedInResults = (results: Pick<QuizResult, 'category' | 'incorrectAnswers'>[]): string[] => {
  const keys = results.flatMap(({ category, incorrectAnswers }) => {
    const pool = category === 'basic' ? quizQuestions : questionsInTheme(category);
    return incorrectAnswers.flatMap((id) => {
      const found = pool.filter((q) => q.id === id);
      return found.length === 1 ? [questionKey(found[0])] : [];
    });
  });
  return [...new Set(keys)];
};
