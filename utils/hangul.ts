const INITIALS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const VOWELS = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const FINALS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];

/** 部品を順に組み立てて文字にする。次に母音が来る子音は、パッチムではなく次の文字の頭になる。 */
export const composeHangul = (parts: string[]): string => {
  let out = '';
  for (let i = 0; i < parts.length; ) {
    const initial = INITIALS.indexOf(parts[i]);
    const vowel = VOWELS.indexOf(parts[i + 1]);
    if (initial < 0 || vowel < 0) {
      out += parts[i++];
      continue;
    }
    i += 2;
    const final = FINALS.indexOf(parts[i] ?? '');
    const hasFinal = final > 0 && !VOWELS.includes(parts[i + 1]);
    if (hasFinal) i++;
    out += String.fromCharCode(0xac00 + (initial * 21 + vowel) * 28 + (hasFinal ? final : 0));
  }
  return out;
};
