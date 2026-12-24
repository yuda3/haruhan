import { Expression, Question } from '../types';

const HANGUL = /[가-힣]/;
const JAPANESE = /[ぁ-んァ-ヶ一-龠]/;
const isKorean = (text: string) => HANGUL.test(text) && !JAPANESE.test(text);
const isJapanese = (text: string) => JAPANESE.test(text) && !HANGUL.test(text);

/** 「○○」は韓国語で？ */
const ASKS_KOREAN = /^「([^」]+)」(?:は|は韓国語で)[？?]$/;
/** 「○○」の意味は？ */
const ASKS_MEANING = /^「([^」]+)」の意味は？$/;

/** 読み上げる文にする。「〜」や注記を外し、韓国語だけにならなければ読まない。 */
const toSpeech = (text: string): string | undefined => {
  // 名前を入れる「~~」が途中にある文は、そこだけ抜くと不自然になる
  if (/\S.*[〜~].*\S/.test(text)) return undefined;
  const speech = text.replace(/[〜~]|\([^)]*\)/g, '').trim();
  return /^[가-힣 ?!,.]+$/.test(speech) ? speech : undefined;
};

/**
 * テーマ別クイズの1問を、結果画面で読み返せる形にする。
 * 場面を聞く問題もあるので、問いの形がはっきりしているときだけ
 * 「韓国語＋意味」の組にし、それ以外は答えと問題文をそのまま見せる。
 */
export const quizExpression = (q: Question): Expression => {
  const question = q.question.trim();
  const answer = q.options[q.correctAnswer].trim();
  const note = q.explanation;

  const korean = question.match(ASKS_MEANING)?.[1];
  if (korean && isKorean(korean)) return { text: korean, meaning: answer, note, speech: toSpeech(korean) };

  const isPhrase = isKorean(answer);
  const japanese = question.match(ASKS_KOREAN)?.[1];
  return {
    text: answer,
    meaning: isPhrase && japanese && isJapanese(japanese) ? japanese : question,
    note,
    speech: isPhrase ? toSpeech(answer) : undefined,
  };
};
