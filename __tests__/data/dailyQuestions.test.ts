import { DAILY_STEPS, QUESTIONS_PER_STEP } from '../../constants/daily';
import { DAILY_UNITS, GRAMMAR_ITEMS, LISTENING_ITEMS, ORDER_ITEMS } from '../../data/dailyItems';
import { dailyLevel, getDailyQuestions } from '../../data/dailyQuestions';

const all = DAILY_UNITS.flatMap((units, group) =>
  units.flatMap((_, day) => DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, group, day)))
);
const total = DAILY_UNITS.flat().length * DAILY_STEPS.length * QUESTIONS_PER_STEP;

describe('今日の問題', () => {
  it('問題群・種類ごとに1日3問ずつあり、番号は重複しない', () => {
    const items = [...ORDER_ITEMS, ...LISTENING_ITEMS, ...GRAMMAR_ITEMS];
    [ORDER_ITEMS, LISTENING_ITEMS, GRAMMAR_ITEMS].forEach((kind) =>
      kind.forEach((group, i) => expect(group).toHaveLength(DAILY_UNITS[i].length * QUESTIONS_PER_STEP))
    );
    expect(new Set(items.flat().map((i) => i.id)).size).toBe(total);
  });

  it('全部の日を終えると全問が出る', () => {
    expect(new Set(all.map((q) => q.id)).size).toBe(total);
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
    const today = getDailyQuestions('grammar', 0, 0);
    expect(getDailyQuestions('grammar', 0, 0)).toEqual(today);
    expect(getDailyQuestions('grammar', 0, 1)[0].id).not.toBe(today[0].id);
  });

  it('どの日にもテーマの説明がある', () => {
    expect(DAILY_UNITS).toHaveLength(4);
    DAILY_UNITS.flat().forEach((u) => expect(u.title && u.canDo && u.point).toBeTruthy());
  });

  it('聞きとりは、原稿の誤答か返事をそのまま選択肢にする', () => {
    LISTENING_ITEMS.flat().forEach((item) => expect(!!item.wrong).toBe(!item.reply));
    const [meaning, , reply] = getDailyQuestions('listening', 0, 0);
    expect(meaning).toMatchObject({ isReply: false, answer: 'こんにちは。私はユナです。' });
    expect([...meaning.choices].sort()).toEqual(
      ['こんにちは。私はユナです。', 'こんにちは。ユナさんですか？', 'さようなら、ユナさん。'].sort()
    );
    expect(reply).toMatchObject({ isReply: true, ja: 'お名前は何ですか？', answer: '다나카예요.' });
    expect([...reply.choices].sort()).toEqual(['네, 맞아요.', '다나카예요.', '일본이에요.']);
  });

  it('レベル未設定なら初級', () => {
    expect([undefined, 'beginner', 'intermediate', 'advanced'].map((l) => dailyLevel(l as never))).toEqual([0, 0, 1, 2]);
  });
});
