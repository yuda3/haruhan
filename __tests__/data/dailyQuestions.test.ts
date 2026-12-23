import { DAILY_STEPS } from '../../constants/daily';
import { GRAMMAR_ITEMS, LISTENING_ITEMS, ORDER_ITEMS } from '../../data/dailyItems';
import { dailyLevel, getDailyQuestions } from '../../data/dailyQuestions';
import { localDate } from '../../utils/localDate';

const dates = Array.from({ length: 20 }, (_, i) => localDate(new Date(2026, 11, 20 + i)));
const all = [0, 1, 2].flatMap((level) =>
  dates.flatMap((date) => DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, level, date)))
);

describe('今日の問題', () => {
  it('レベル・種類ごとに20問あり、番号は重複しない', () => {
    const items = [...ORDER_ITEMS, ...LISTENING_ITEMS, ...GRAMMAR_ITEMS];
    items.forEach((level) => expect(level).toHaveLength(20));
    expect(new Set(items.flat().map((i) => i.id)).size).toBe(180);
  });

  it('20日で全問が出る', () => {
    expect(new Set(all.map((q) => q.id)).size).toBe(180);
  });

  it('どの問題も選択肢が重複せず、正解がちょうど1つある', () => {
    all.forEach((q) => {
      if (q.kind === 'order') {
        // 同じ単語で並べられ、はじめから正解の順にはなっていない
        q.accepted.forEach((a) => a.split(' ').forEach((w) => expect(q.choices).toContain(w)));
        q.accepted.forEach((a) => expect(a.split(' ').sort()).toEqual(q.accepted[0].split(' ').sort()));
        expect(q.accepted).not.toContain(q.choices.join(' '));
      } else {
        expect(q.choices).toHaveLength(3);
        expect(new Set(q.choices).size).toBe(3);
        expect(q.choices).toContain(q.answer);
      }
      if (q.kind === 'grammar') expect(q.note).toBeTruthy();
    });
  });

  it('同じ日なら同じ問題・同じ並びで、翌日は変わる', () => {
    const today = getDailyQuestions('grammar', 0, '2026-12-23');
    expect(getDailyQuestions('grammar', 0, '2026-12-23')).toEqual(today);
    expect(getDailyQuestions('grammar', 0, '2026-12-24')[0].id).not.toBe(today[0].id);
  });

  it('レベル未設定なら初級', () => {
    expect([undefined, 'beginner', 'intermediate', 'advanced'].map((l) => dailyLevel(l as never))).toEqual([0, 0, 1, 2]);
  });
});
