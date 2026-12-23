import AsyncStorage from '@react-native-async-storage/async-storage';
import { storageService } from '../../services/storageService';

const done = [true, false, false]; // 正答率は関係ない
const all = { listening: done, grammar: done, order: done };
const at = (d: number, h = 9) => jest.setSystemTime(new Date(2026, 11, d, h));
const where = async () => {
  const { level, day, round, answers } = await storageService.getDaily(0);
  return [round, level + 1, day + 1, Object.values(answers).flat().length];
};
const finish = async () => storageService.saveDaily({ ...(await storageService.getDaily(0)), answers: all });

describe('7日コース', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    at(1);
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });
  afterEach(() => jest.useRealTimers());

  it('いつ始めても1日目から。終えた日のうちは進まず、次の日に進む', async () => {
    expect(await where()).toEqual([1, 1, 1, 0]);
    await finish();
    at(1, 23);
    expect(await where()).toEqual([1, 1, 1, 9]);
    at(2, 0);
    expect(await where()).toEqual([1, 1, 2, 0]);
  });

  it('何日休んでも、次の1日分だけ進む', async () => {
    await finish();
    at(20);
    expect(await where()).toEqual([1, 1, 2, 0]);
    at(25);
    expect(await where()).toEqual([1, 1, 2, 0]);
  });

  it('途中でやめた日は、次の日も同じところから続ける', async () => {
    await storageService.saveDaily({ ...(await storageService.getDaily(0)), answers: { ...all, order: [true] } });
    at(2);
    expect(await where()).toEqual([1, 1, 1, 7]);
    await finish();
    expect(await where()).toEqual([1, 1, 1, 9]);
    at(3);
    expect(await where()).toEqual([1, 1, 2, 0]);
  });

  it('7日で次のレベルへ。レベル3を終えると2周目としてレベル1に戻る', async () => {
    const seen: number[][] = [];
    for (let d = 1; d <= 22; d++) {
      at(d);
      seen.push((await where()).slice(0, 3));
      await finish();
    }
    expect([seen[6], seen[7], seen[13], seen[14], seen[20], seen[21]]).toEqual([
      [1, 1, 7], [1, 2, 1], [1, 2, 7], [1, 3, 1], [1, 3, 7], [2, 1, 1],
    ]);
  });

  it('日付で問題を決めていたころの記録は使わず、1日目から始める', async () => {
    await AsyncStorage.setItem('@daily_u1', JSON.stringify({ date: '2026-12-01', level: 0, answers: all }));
    expect(await where()).toEqual([1, 1, 1, 0]);
  });
});
