import { daysBetween, localDate } from '../utils/localDate';

/** 「今日のひとこと」。1日に1つ、順番に出す。 */
export const DAILY_PHRASES = [
  { ko: '보고 싶었어요', ja: '会いたかったです' },
  { ko: '밥 먹었어요?', ja: 'ごはん食べましたか？' },
  { ko: '오늘도 고마워요', ja: '今日もありがとう' },
  { ko: '저는 괜찮아요', ja: '私は大丈夫です' },
  { ko: '이거 얼마예요?', ja: 'これ、いくらですか？' },
  { ko: '잘 자요', ja: 'おやすみなさい' },
  { ko: '힘내세요', ja: 'がんばってください' },
  { ko: '조심히 가세요', ja: '気をつけて帰ってください' },
  { ko: '천천히 말해 주세요', ja: 'ゆっくり話してください' },
  { ko: '오늘 날씨 좋네요', ja: '今日はいい天気ですね' },
  { ko: '사진 찍어도 돼요?', ja: '写真を撮ってもいいですか？' },
  { ko: '기다릴게요', ja: '待っています' },
  { ko: '맛있게 드세요', ja: 'おいしく召し上がってください' },
  { ko: '또 만나요', ja: 'また会いましょう' },
];

export const phraseOfTheDay = (date = new Date()) => {
  return DAILY_PHRASES[daysBetween('2026-01-01', localDate(date)) % DAILY_PHRASES.length];
};
