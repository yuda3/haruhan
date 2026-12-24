import { Expression, Question } from '../types';

const HANGUL = /[가-힣]/;
const JAPANESE = /[ぁ-んァ-ヶ一-龠]/;
export const isKorean = (text: string) => HANGUL.test(text) && !JAPANESE.test(text);
const isJapanese = (text: string) => JAPANESE.test(text) && !HANGUL.test(text);

/** 「○○」は韓国語で？ */
const ASKS_KOREAN = /^「([^」]+)」(?:は|は韓国語で|는 한국어로)[？?]$/;
/** 「○○」의 의미는? */
const ASKS_MEANING = /^「([^」]+)」의 (?:관용적 |비유적 )?의미는[？?]$/;
/** 「모두 쓸 수 있어요」（どれも使える）のように、表現そのものではない答え。 */
const ALL_OF_THEM = /^(모두|둘 다)/;

/**
 * テーマ別クイズの1問を、結果画面で読み返せる形にする。
 * 「合わないものは？」のような問題もあるので、問いの形がはっきりしているときだけ
 * 「韓国語＋意味」の組にし、それ以外は答えと問題文をそのまま見せる。
 */
export const quizExpression = (q: Question): Expression => {
  const question = q.question.trim();
  const answer = q.options[q.correctAnswer].trim();
  const note = q.explanation;

  const korean = question.match(ASKS_MEANING)?.[1];
  if (korean && isKorean(korean)) return { text: korean, meaning: answer, note, speech: korean };

  const isPhrase = isKorean(answer) && !ALL_OF_THEM.test(answer);
  const japanese = question.match(ASKS_KOREAN)?.[1];
  return {
    text: answer,
    meaning: isPhrase && japanese && isJapanese(japanese) ? japanese : question,
    note,
    speech: isPhrase ? answer : undefined,
  };
};
