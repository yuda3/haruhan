import { missedInResults, pickQuestions, questionByKey, questionKey, questionsInTheme, quizQuestions } from '../../data/quizzes';
import { THEMES, timesToUnlock, UNLOCK } from '../../data/themes';
import { CategoryProgress } from '../../types';

const ids = (keys: string[]) => keys.map((key) => questionByKey(key)?.id);

describe('テーマの問題', () => {
  it('カテゴリと番号の組は、どの問題とも重ならない', () => {
    expect(new Set(quizQuestions.map(questionKey)).size).toBe(quizQuestions.length);
  });

  it('どの問題も、ちょうど1つのテーマに入っている', () => {
    const all = THEMES.flatMap(({ id }) => questionsInTheme(id).map(questionKey));
    expect(all.sort()).toEqual(quizQuestions.map(questionKey).sort());
  });

  it('どのテーマにも5問以上あり、同じテーマの中では番号が重ならない', () => {
    THEMES.forEach(({ id }) => {
      const questions = questionsInTheme(id);
      expect(questions.length).toBeGreaterThanOrEqual(5);
      expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    });
  });

  it('選択肢をまぜても、正解は変わらない', () => {
    const picked = pickQuestions(quizQuestions, quizQuestions.length);
    expect(picked).toHaveLength(quizQuestions.length);
    picked.forEach((q) => {
      const original = questionByKey(questionKey(q))!;
      expect(q.options[q.correctAnswer]).toBe(original.options[original.correctAnswer]);
    });
    expect(pickQuestions(quizQuestions, 5)).toHaveLength(5);
  });
});

describe('missedInResults', () => {
  it('番号が重なっていたら、解いたテーマの問題だけを取り出し、わからなければ選ばない', () => {
    const shared = questionsInTheme('travel_daily').find((q) => questionByKey(`basic:${q.id}`))!;
    expect(missedInResults([{ category: 'travel_daily', incorrectAnswers: [shared.id] }])).toEqual([questionKey(shared)]);
    expect(missedInResults([{ category: 'basic', incorrectAnswers: [shared.id] }])).toEqual([]);
  });

  it('basic に入っていたおまかせの問題を探し、なくなった問題と重なりは除く', () => {
    const other = questionsInTheme('fanLetter')[0];
    const keys = missedInResults([
      { category: 'basic', incorrectAnswers: [other.id, -1] },
      { category: 'basic', incorrectAnswers: [other.id] },
    ]);
    expect(ids(keys)).toEqual([other.id]);
  });
});

it('閉じているテーマは、点数にかかわらず決まった回数で開く', () => {
  const done = (completedQuizzes: number) =>
    timesToUnlock([{ category: UNLOCK.theme, completedQuizzes, bestScore: 0 } as CategoryProgress]);
  expect(timesToUnlock([])).toBe(2);
  expect([done(1), done(2), done(9)]).toEqual([1, 0, 0]);
});
