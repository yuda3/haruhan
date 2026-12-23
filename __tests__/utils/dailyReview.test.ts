import { addMissed, answerReview, DailyReview, openReview } from '../../utils/dailyReview';

const all = () => true;
const open = (review: DailyReview | null, today: string) => openReview(review, today, all);
const missed = (today: string, ...ids: string[]) =>
  ids.reduce((review, id) => addMissed(review, id, today), open(null, today));

describe('まちがえた問題の復習', () => {
  it('次の日に1回、正解ならその1週間後にもう1回出して終わる', () => {
    let r = missed('2026-12-24', 'a');
    expect(r.queue).toEqual([]);
    expect(open(r, '2026-12-24').queue).toEqual([]);
    r = open(r, '2026-12-25');
    expect(r.queue).toEqual(['a']);
    r = answerReview(r, true, '2026-12-25');
    expect(r.items).toEqual([{ id: 'a', stage: 2, due: '2027-01-01' }]);
    expect(open(r, '2026-12-31').queue).toEqual([]);
    r = open(r, '2027-01-01');
    expect(r.queue).toEqual(['a']);
    expect(answerReview(r, true, '2027-01-01').items).toEqual([]);
  });

  it.each([1, 2] as const)('%i回目の復習でまちがえたら、次の日からやり直す', (stage) => {
    const r = open({ date: '2026-12-01', items: [{ id: 'a', stage, due: '2026-12-10' }], queue: [], answers: [] }, '2026-12-10');
    expect(answerReview(r, false, '2026-12-10').items).toEqual([{ id: 'a', stage: 1, due: '2026-12-11' }]);
  });

  it('1日5問まで。古いものから出し、あふれた分は次の日にまわす', () => {
    let r = missed('2026-12-01', 'a', 'b');
    r = ['c', 'd', 'e', 'f', 'g'].reduce((acc, id) => addMissed(acc, id, '2026-12-02'), r);
    r = open(r, '2026-12-05');
    expect(r.queue).toEqual(['a', 'b', 'c', 'd', 'e']);
    for (let i = 0; i < 5; i++) r = answerReview(r, true, '2026-12-05');
    expect(open(r, '2026-12-05').queue).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(open(r, '2026-12-06').queue).toEqual(['f', 'g']);
  });

  it('途中でやめたり休んだりしても、残りは次に開いた日に出る', () => {
    let r = open(missed('2026-12-01', 'a', 'b'), '2026-12-02');
    r = answerReview(r, true, '2026-12-02');
    expect(open(r, '2026-12-05').queue).toEqual(['b']);
  });

  it('同じ問題をまたまちがえても、二重に出さない', () => {
    const r = addMissed(missed('2026-12-01', 'a'), 'a', '2026-12-03');
    expect(r.items).toEqual([{ id: 'a', stage: 1, due: '2026-12-04' }]);
  });

  it('アップデートでなくなった問題は出さない', () => {
    const r = openReview(missed('2026-12-01', 'gone', 'a'), '2026-12-02', (id) => id !== 'gone');
    expect([r.queue, r.items.length]).toEqual([['a'], 1]);
  });
});
