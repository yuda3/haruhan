import { DAILY_STEPS, QUESTIONS_PER_STEP } from '../../constants/daily';
import { DAILY_UNITS, GRAMMAR_ITEMS, LISTENING_ITEMS, ORDER_ITEMS } from '../../data/dailyItems';
import { getDailyQuestions, questionById } from '../../data/dailyQuestions';
import { COURSES } from '../../data/courses';
import { HANGUL_DAYS } from '../../data/hangulItems';
import { composeHangul } from '../../utils/hangul';

const talk = COURSES.filter(({ id }) => id !== 'hangul');
const all = talk.flatMap(({ id, units }) =>
  units.flatMap((_, day) => DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, id, day)))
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
      } else if (q.kind === 'listening' || q.kind === 'grammar') {
        expect(q.choices).toHaveLength(3);
        expect(new Set(q.choices).size).toBe(3);
        expect(q.choices).toContain(q.answer);
      }
      if (q.kind === 'grammar') expect(q.note).toBeTruthy();
    });
  });

  it('同じ日なら同じ問題・同じ並びで、翌日は変わる', () => {
    const today = getDailyQuestions('grammar', 'talk1', 0);
    expect(getDailyQuestions('grammar', 'talk1', 0)).toEqual(today);
    expect(getDailyQuestions('grammar', 'talk1', 1)[0].id).not.toBe(today[0].id);
  });

  it('どの日にもテーマの説明がある', () => {
    expect(DAILY_UNITS).toHaveLength(4);
    DAILY_UNITS.flat().forEach((u) => expect(u.title && u.canDo && u.point).toBeTruthy());
  });

  it('聞きとりは、原稿の誤答か返事をそのまま選択肢にする', () => {
    LISTENING_ITEMS.flat().forEach((item) => expect(!!item.wrong).toBe(!item.reply));
    const [meaning, , reply] = getDailyQuestions('listening', 'talk1', 0);
    expect(meaning).toMatchObject({ isReply: false, answer: 'こんにちは。私はユナです。' });
    expect([...meaning.choices].sort()).toEqual(
      ['こんにちは。私はユナです。', 'こんにちは。ユナさんですか？', 'さようなら、ユナさん。'].sort()
    );
    expect(reply).toMatchObject({ isReply: true, ja: 'お名前は何ですか？', answer: '다나카예요.' });
    expect([...reply.choices].sort()).toEqual(['네, 맞아요.', '다나카예요.', '일본이에요.']);
  });
});

describe('ハングルを読むコース', () => {
  const days = HANGUL_DAYS.map((_, day) => DAILY_STEPS.map(({ kind }) => getDailyQuestions(kind, 'hangul', day)));

  it('1日9問ずつあり、番号からも探せる', () => {
    days.forEach((steps) => steps.forEach((qs) => expect(qs).toHaveLength(QUESTIONS_PER_STEP)));
    const ids = days.flat(2).map((q) => q.id);
    expect(new Set(ids).size).toBe(HANGUL_DAYS.length * 9);
    ids.forEach((id) => expect(questionById(id)?.id).toBe(id));
  });

  it('正解は1つで、部品を組み立てると答えの文字になる', () => {
    days.flat(2).forEach((q) => {
      if (q.kind === 'build') {
        expect(composeHangul(q.parts)).toBe(q.ko);
        expect(q.choices.length - q.parts.length).toBe(2);
        expect(q.choices.join('')).not.toContain(q.parts.join(''));
      } else {
        expect(new Set(q.choices).size).toBe(q.kind === 'letter' ? 4 : 3);
        expect(q.choices).toContain(q.kind === 'letter' || q.kind === 'sound' ? q.answer : '');
      }
    });
  });

  it('いまは同じ音になる文字を、選択肢に並べない', () => {
    const same = (c: string) =>
      c.normalize('NFD').replace(/\u1166/g, '\u1162').replace(/[\u116b\u1170]/g, '\u116c').replace(/[\u11ae\u11ba\u11bd\u11be\u11c0\u11c2]/g, 'T');
    days.flat(2).forEach((q) => {
      if (q.kind === 'letter' || q.kind === 'sound') expect(new Set(q.choices.map(same)).size).toBe(q.choices.length);
    });
  });

  it('まだ習っていない文字は出さない', () => {
    const jamo = (text: string) => [...text.normalize('NFD')].map((c) => c.charCodeAt(0));
    const known = new Set(jamo('아'));
    HANGUL_DAYS.forEach((day) => {
      day.letters.forEach(({ sound }) => jamo(sound).forEach((c) => known.add(c)));
      // 最後の日のあいさつだけは、まとまりのまま組み立てる
      const words = [...day.listen, ...day.read, ...day.build].flatMap((i) => [i.ko, ...(i.wrong ?? [])]).filter((w) => w !== '안녕하세요');
      const unknown = words.filter((w) => jamo(w).some((c) => c < 0x11a8 && !known.has(c)));
      expect(unknown).toEqual([]);
    });
  });
});
