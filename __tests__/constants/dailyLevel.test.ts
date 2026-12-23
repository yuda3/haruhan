import { levelAt, leveledUp, levelOf } from '../../constants/daily';

const answers = (listening: number, grammar = 0, order = 0) => ({
  listening: Array(listening).fill(false),
  grammar: Array(grammar).fill(false),
  order: Array(order).fill(false),
});

describe('レベル', () => {
  it('Lv.1〜9は1日、10レベルごとに1日ずつ長くなり、Lv.90からは10日のまま', () => {
    const levels = [0, 1, 8, 9, 10, 11, 28, 29, 31, 32].map((days) => levelAt(days).level);
    expect(levels).toEqual([1, 2, 9, 10, 10, 11, 19, 20, 20, 21]);
    // 9 + 10×(2+…+9) = 449日で Lv.90
    expect([448, 449, 458, 459, 549, 649].map((days) => levelAt(days).level)).toEqual([89, 90, 90, 91, 100, 110]);
  });

  it('日数が増えて、レベルが下がることはない', () => {
    for (let d = 1; d < 1000; d++) {
      const step = levelAt(d).level - levelAt(d - 1).level;
      expect(step === 0 || step === 1).toBe(true);
    }
  });

  it('途中は解いた数だけ棒が進み、終えると1日と数える。全部まちがえても上がる', () => {
    expect(levelOf({ finishedDays: 2, answers: answers(3) })).toEqual({ level: 3, daysLeft: 1, ratio: 1 / 3 });
    expect(levelOf({ finishedDays: 2, answers: answers(3, 3, 3) })).toEqual({ level: 4, daysLeft: 1, ratio: 0 });
    expect(levelOf({ finishedDays: 9, answers: answers(3, 3, 3) })).toEqual({ level: 10, daysLeft: 1, ratio: 0.5 });
  });

  it('上がった日だけ祝う', () => {
    expect(leveledUp({ finishedDays: 2, answers: answers(3, 3, 2) })).toBe(false);
    expect(leveledUp({ finishedDays: 2, answers: answers(3, 3, 3) })).toBe(true);
    expect(leveledUp({ finishedDays: 9, answers: answers(3, 3, 3) })).toBe(false);
    expect(leveledUp({ finishedDays: 10, answers: answers(3, 3, 3) })).toBe(true);
  });
});
