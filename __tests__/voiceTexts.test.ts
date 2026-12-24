import { existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { VOICE_FILES } from '../data/voiceFiles';
import { voiceTexts } from '../data/voiceTexts';
import texts from '../scripts/voice/texts.json';

// 落ちたら node scripts/voice/list.js を実行し、増えた文の音声を作る
it('音声の一覧が、いまの問題とそろっている', () => {
  expect(Object.values(texts)).toEqual(voiceTexts());
});

it('数字や英字のまま残っている文がない（読み方がぶれるため）', () => {
  expect(voiceTexts().filter((text) => /[0-9A-Za-z]/.test(text))).toEqual([]);
});

it('どの文にも音声ファイルがあり、使わないファイルは残っていない', () => {
  const dir = join(__dirname, '../assets/voice');
  expect(Object.keys(VOICE_FILES)).toEqual(voiceTexts());
  expect(Object.keys(texts).filter((id) => !existsSync(join(dir, `${id}.m4a`)))).toEqual([]);
  expect(readdirSync(dir).filter((f) => f.endsWith('.m4a')).length).toBe(Object.keys(texts).length);
});
