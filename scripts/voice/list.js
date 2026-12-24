/** 音声にする文の一覧（texts.json）と、アプリが使う対応表（data/voiceFiles.ts）を作り直す。問題を足したり直したりしたら実行する。 */
const { createHash } = require('crypto');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

require.extensions['.ts'] = (module, file) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText,
    file
  );
const VOICE = path.join(__dirname, '../../assets/voice');
const { voiceTexts } = require('../../data/voiceTexts.ts');

// 名前を文から決めるので、文を直すとその文だけ作り直しになる。数字だけの名前は並び順が変わるため v をつける
const list = Object.fromEntries(
  voiceTexts().map((text) => [`v${createHash('sha1').update(text).digest('hex').slice(0, 10)}`, text])
);
fs.writeFileSync(path.join(__dirname, 'texts.json'), `${JSON.stringify(list, null, 2)}\n`);
fs.writeFileSync(
  path.join(__dirname, '../../data/voiceFiles.ts'),
  `/** scripts/voice/list.js が作る。手で直さない。 */
export const VOICE_FILES: Record<string, number> = {
${Object.entries(list)
  // まだない音声を require するとビルドできない
  .filter(([id]) => fs.existsSync(path.join(VOICE, `${id}.m4a`)))
  .map(([id, text]) => `  ${JSON.stringify(text)}: require('../assets/voice/${id}.m4a'),`)
  .join('\n')}
};
`
);
console.log(`${Object.keys(list).length}개 문장`);
