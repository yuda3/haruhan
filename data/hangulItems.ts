import { DailyUnit, HangulLetter } from './dailyItems';

/** 「ハングルを読む」コース。1日9問で、聞く→読む→作るが3問ずつ。 */
export interface HangulItem {
  id: string;
  ko: string;
  /** 読み方。言葉になっているものは意味。 */
  ja: string;
  /** 聞く問題では文字、読む問題では音の誤答。 */
  wrong?: string[];
  /** 作る問題で、使う部品の順。 */
  parts?: string[];
  /** 作る問題で、使わない部品。 */
  decoys?: string[];
  note?: string;
}

export interface HangulDay extends DailyUnit {
  letters: HangulLetter[];
  /** 聞こえた文字を選ぶ。 */
  listen: HangulItem[];
  /** 文字に合う音を選ぶ。 */
  read: HangulItem[];
  /** 部品を組み立てる。 */
  build: HangulItem[];
}

export const HANGUL_DAYS: HangulDay[] = [
  {
    title: '基本の母音',
    canDo: '母音6つを読める',
    point: 'ㅓとㅗは、どちらもカタカナでは「オ」。ㅓは口を開けて、ㅗは口を丸めます。母音だけの文字には、音のないㅇを付けて「아」と書きます。',
    letters: [
      { letter: 'ㅏ', sound: '아', ja: 'ア' },
      { letter: 'ㅓ', sound: '어', ja: '口を開けたオ' },
      { letter: 'ㅗ', sound: '오', ja: '口を丸めたオ' },
      { letter: 'ㅜ', sound: '우', ja: '口を丸めたウ' },
      { letter: 'ㅡ', sound: '으', ja: '口を横に引くウ' },
      { letter: 'ㅣ', sound: '이', ja: 'イ' },
    ],
    listen: [
      { id: 'hl-01', ko: '아', ja: 'ア', wrong: ['어', '오', '이'], note: '線が右に出ていれば「ア」です。' },
      { id: 'hl-02', ko: '우', ja: '口を丸めたウ', wrong: ['으', '오', '이'], note: 'ㅜは線が下、ㅗは線が上です。' },
      { id: 'hl-03', ko: '어', ja: '口を開けたオ', wrong: ['오', '아', '으'], note: 'ㅏと反対に、線が左に出ます。' },
    ],
    read: [
      { id: 'hr-01', ko: '이', ja: 'イ', wrong: ['아', '우'], note: 'たて線1本で「イ」です。' },
      { id: 'hr-02', ko: '오', ja: '口を丸めたオ', wrong: ['어', '이'], note: '口を小さく丸めて「オ」と言います。' },
      { id: 'hr-03', ko: '으', ja: '口を横に引くウ', wrong: ['우', '아'], note: '「イ」の口のまま「ウ」と言うと、近い音になります。' },
    ],
    build: [
      { id: 'hb-01', ko: '오', ja: '数字の5', parts: ['ㅇ', 'ㅗ'], decoys: ['ㅓ', 'ㅜ'], note: 'ㅗは、ㅇの下に書きます。' },
      { id: 'hb-02', ko: '아이', ja: '子ども', parts: ['ㅇ', 'ㅏ', 'ㅇ', 'ㅣ'], decoys: ['ㅓ', 'ㅡ'], note: 'ㅏとㅣは、ㅇの右に書きます。' },
      { id: 'hb-03', ko: '오이', ja: 'きゅうり', parts: ['ㅇ', 'ㅗ', 'ㅇ', 'ㅣ'], decoys: ['ㅜ', 'ㅏ'] },
    ],
  },
  {
    title: '基本の子音①',
    canDo: 'ㄱ・ㄴ・ㄷ・ㄹ・ㅁを読める',
    point: '子音と母音を組み合わせて、1文字にします。ㄱ＋ㅏ＝가。ㅏ・ㅓ・ㅣは子音の右に、ㅗ・ㅜ・ㅡは下に付きます。',
    letters: [
      { letter: 'ㄱ', sound: '가', ja: 'カ行' },
      { letter: 'ㄴ', sound: '나', ja: 'ナ行' },
      { letter: 'ㄷ', sound: '다', ja: 'タ行' },
      { letter: 'ㄹ', sound: '라', ja: 'ラ行' },
      { letter: 'ㅁ', sound: '마', ja: 'マ行' },
    ],
    listen: [
      { id: 'hl-04', ko: '나', ja: 'ナ', wrong: ['다', '라', '마'], note: 'ㄴは、舌の先が上の歯の裏に付いた形です。' },
      { id: 'hl-05', ko: '모', ja: '口を丸めたモ', wrong: ['노', '고', '로'], note: 'ㅁは、とじた口の形です。' },
      { id: 'hl-06', ko: '구', ja: '口を丸めたク', wrong: ['누', '두', '무'] },
    ],
    read: [
      { id: 'hr-04', ko: '다', ja: 'タ', wrong: ['나', '마'], note: 'ㄷはㄴの上に線を1本足した形です。' },
      { id: 'hr-05', ko: '리', ja: 'リ', wrong: ['니', '미'] },
      { id: 'hr-06', ko: '너', ja: '口を開けたノ', wrong: ['노', '거'], note: 'ㅓなので、口を開けて「ノ」と言います。' },
    ],
    build: [
      { id: 'hb-04', ko: '다리', ja: '足・橋', parts: ['ㄷ', 'ㅏ', 'ㄹ', 'ㅣ'], decoys: ['ㄴ', 'ㅓ'] },
      { id: 'hb-05', ko: '나무', ja: '木', parts: ['ㄴ', 'ㅏ', 'ㅁ', 'ㅜ'], decoys: ['ㄷ', 'ㅗ'] },
      { id: 'hb-06', ko: '어머니', ja: '母', parts: ['ㅇ', 'ㅓ', 'ㅁ', 'ㅓ', 'ㄴ', 'ㅣ'], decoys: ['ㅗ', 'ㄹ'] },
    ],
  },
  {
    title: '基本の子音②',
    canDo: 'ㅂ・ㅅ・ㅇ・ㅈ・ㅎを読める',
    point: 'ㄱ・ㄷ・ㅂ・ㅈは、言葉の途中に来るとにごります。「아버지（父）」は「アポチ」ではなく「アボジ」のように聞こえます。',
    letters: [
      { letter: 'ㅂ', sound: '바', ja: 'パ行' },
      { letter: 'ㅅ', sound: '사', ja: 'サ行' },
      { letter: 'ㅇ', sound: '아', ja: '音なし' },
      { letter: 'ㅈ', sound: '자', ja: 'チャ行' },
      { letter: 'ㅎ', sound: '하', ja: 'ハ行' },
    ],
    listen: [
      { id: 'hl-07', ko: '사', ja: 'サ', wrong: ['자', '하', '바'] },
      { id: 'hl-08', ko: '호', ja: '口を丸めたホ', wrong: ['보', '소', '조'], note: 'ㅎは、ㅇの上に線が付いた形です。' },
      { id: 'hl-09', ko: '비', ja: '雨', wrong: ['시', '지', '히'] },
    ],
    read: [
      { id: 'hr-07', ko: '하', ja: 'ハ', wrong: ['사', '바'] },
      { id: 'hr-08', ko: '주', ja: '口を丸めたチュ', wrong: ['수', '후'], note: 'ㅈは、ㅅの上に線が付いた形です。' },
      { id: 'hr-09', ko: '버', ja: '口を開けたポ', wrong: ['보', '서'] },
    ],
    build: [
      { id: 'hb-07', ko: '바다', ja: '海', parts: ['ㅂ', 'ㅏ', 'ㄷ', 'ㅏ'], decoys: ['ㅅ', 'ㅗ'], note: '2文字目のㄷはにごって「パダ」のように聞こえます。' },
      { id: 'hb-08', ko: '하나', ja: '1つ', parts: ['ㅎ', 'ㅏ', 'ㄴ', 'ㅏ'], decoys: ['ㅈ', 'ㅓ'] },
      { id: 'hb-09', ko: '아버지', ja: '父', parts: ['ㅇ', 'ㅏ', 'ㅂ', 'ㅓ', 'ㅈ', 'ㅣ'], decoys: ['ㅎ', 'ㅗ'] },
    ],
  },
  {
    title: 'ヤ行と強い息の音',
    canDo: 'ㅑ・ㅕ・ㅛ・ㅠとㅋ・ㅌ・ㅍ・ㅊを読める',
    point: '母音の短い線が2本になると、ヤ行の音になります。ㅋ・ㅌ・ㅍ・ㅊは、手のひらに息が当たるくらい強く息を出します。',
    letters: [
      { letter: 'ㅑ', sound: '야', ja: 'ヤ' },
      { letter: 'ㅕ', sound: '여', ja: '口を開けたヨ' },
      { letter: 'ㅛ', sound: '요', ja: '口を丸めたヨ' },
      { letter: 'ㅠ', sound: '유', ja: 'ユ' },
      { letter: 'ㅋ', sound: '카', ja: '息の強いカ行' },
      { letter: 'ㅌ', sound: '타', ja: '息の強いタ行' },
      { letter: 'ㅍ', sound: '파', ja: '息の強いパ行' },
      { letter: 'ㅊ', sound: '차', ja: '息の強いチャ行' },
    ],
    listen: [
      { id: 'hl-10', ko: '유', ja: 'ユ', wrong: ['요', '여', '야'] },
      { id: 'hl-11', ko: '코', ja: '鼻', wrong: ['토', '포', '초'], note: 'ㅋは、ㄱに線を1本足した形です。' },
      { id: 'hl-12', ko: '파', ja: 'ねぎ', wrong: ['카', '타', '차'] },
    ],
    read: [
      { id: 'hr-10', ko: '야', ja: 'ヤ', wrong: ['유', '요'] },
      { id: 'hr-11', ko: '차', ja: 'お茶・車', wrong: ['카', '파'] },
      { id: 'hr-12', ko: '여', ja: '口を開けたヨ', wrong: ['요', '야'], note: 'ㅓと同じように、口を開けて言います。' },
    ],
    build: [
      { id: 'hb-10', ko: '우유', ja: '牛乳', parts: ['ㅇ', 'ㅜ', 'ㅇ', 'ㅠ'], decoys: ['ㅛ', 'ㅓ'] },
      { id: 'hb-11', ko: '치마', ja: 'スカート', parts: ['ㅊ', 'ㅣ', 'ㅁ', 'ㅏ'], decoys: ['ㅍ', 'ㅑ'] },
      { id: 'hb-12', ko: '커피', ja: 'コーヒー', parts: ['ㅋ', 'ㅓ', 'ㅍ', 'ㅣ'], decoys: ['ㅌ', 'ㅗ'] },
    ],
  },
  {
    title: 'つまる音',
    canDo: 'ㄲ・ㄸ・ㅃ・ㅆ・ㅉを読める',
    point: '息を出さず、のどをつめて言います。前に小さい「ッ」を入れる感じです。ㄱは弱く、ㅋは息を強く、ㄲはつめて。',
    letters: [
      { letter: 'ㄲ', sound: '까', ja: 'ッカ' },
      { letter: 'ㄸ', sound: '따', ja: 'ッタ' },
      { letter: 'ㅃ', sound: '빠', ja: 'ッパ' },
      { letter: 'ㅆ', sound: '싸', ja: 'ッサ' },
      { letter: 'ㅉ', sound: '짜', ja: 'ッチャ' },
    ],
    listen: [
      { id: 'hl-13', ko: '빠', ja: 'ッパ', wrong: ['까', '따', '싸'] },
      { id: 'hl-14', ko: '까', ja: 'ッカ', wrong: ['카', '짜', '따'], note: 'ㅋは息を強く出し、ㄲは息を出しません。' },
      { id: 'hl-15', ko: '짜', ja: 'ッチャ', wrong: ['차', '싸', '빠'] },
    ],
    read: [
      { id: 'hr-13', ko: '싸', ja: 'ッサ', wrong: ['까', '빠'] },
      { id: 'hr-14', ko: '또', ja: 'また', wrong: ['꼬', '토'], note: 'ㅌは息を強く出し、ㄸは息を出しません。' },
      { id: 'hr-15', ko: '꼬리', ja: 'しっぽ', wrong: ['고리', '코리'], note: '「고리」は輪、「코리」は息の強い音です。' },
    ],
    build: [
      { id: 'hb-13', ko: '아빠', ja: 'パパ', parts: ['ㅇ', 'ㅏ', 'ㅃ', 'ㅏ'], decoys: ['ㅂ', 'ㅓ'] },
      { id: 'hb-14', ko: '토끼', ja: 'うさぎ', parts: ['ㅌ', 'ㅗ', 'ㄲ', 'ㅣ'], decoys: ['ㄱ', 'ㄸ'] },
      { id: 'hb-15', ko: '코끼리', ja: 'ゾウ', parts: ['ㅋ', 'ㅗ', 'ㄲ', 'ㅣ', 'ㄹ', 'ㅣ'], decoys: ['ㅃ', 'ㅜ'] },
    ],
  },
  {
    title: '組み合わせた母音',
    canDo: 'ㅐ・ㅔ・ㅘ・ㅝなどを読める',
    point: 'ㅐとㅔ、ㅚとㅙとㅞは、いまではほとんど同じ音です。聞き分けられなくても、だいじょうぶ。書き方は言葉ごとに覚えます。',
    letters: [
      { letter: 'ㅐ', sound: '애', ja: 'エ' },
      { letter: 'ㅔ', sound: '에', ja: 'エ' },
      { letter: 'ㅖ', sound: '예', ja: 'イェ' },
      { letter: 'ㅘ', sound: '와', ja: 'ワ' },
      { letter: 'ㅝ', sound: '워', ja: 'ウォ' },
      { letter: 'ㅟ', sound: '위', ja: 'ウィ' },
      { letter: 'ㅚ', sound: '외', ja: 'ウェ' },
      { letter: 'ㅙ', sound: '왜', ja: 'ウェ' },
      { letter: 'ㅢ', sound: '의', ja: '口を横に引くウイ' },
    ],
    listen: [
      { id: 'hl-16', ko: '와', ja: 'ワ', wrong: ['워', '위', '애'], note: 'ㅗ＋ㅏで「ワ」です。' },
      { id: 'hl-17', ko: '개', ja: '犬', wrong: ['가', '기', '고'], note: 'ㅐは「エ」。ㅏの右にㅣが付いた形です。' },
      { id: 'hl-18', ko: '귀', ja: '耳', wrong: ['과', '가', '궈'], note: 'ㅜ＋ㅣで「ウィ」です。' },
    ],
    read: [
      { id: 'hr-16', ko: '위', ja: '上', wrong: ['와', '애'] },
      { id: 'hr-17', ko: '워', ja: 'ウォ', wrong: ['와', '위'], note: 'ㅜ＋ㅓで「ウォ」です。' },
      { id: 'hr-18', ko: '왜', ja: 'なぜ', wrong: ['와', '위'] },
    ],
    build: [
      { id: 'hb-16', ko: '의사', ja: '医者', parts: ['ㅇ', 'ㅢ', 'ㅅ', 'ㅏ'], decoys: ['ㅟ', 'ㅓ'] },
      { id: 'hb-17', ko: '돼지', ja: 'ブタ', parts: ['ㄷ', 'ㅙ', 'ㅈ', 'ㅣ'], decoys: ['ㅘ', 'ㅏ'] },
      { id: 'hb-18', ko: '사과', ja: 'りんご', parts: ['ㅅ', 'ㅏ', 'ㄱ', 'ㅘ'], decoys: ['ㅝ', 'ㅐ'] },
    ],
  },
  {
    title: 'パッチム',
    canDo: '「안녕하세요」が読める',
    point: '文字の下に付く子音を「パッチム」といいます。ㅅやㅈなども、最後に来るとㄷと同じ、つまる音になります。',
    letters: [
      { letter: '국', sound: '국', ja: 'ㄱ・つまるク' },
      { letter: '손', sound: '손', ja: 'ㄴ・舌を付けるン' },
      { letter: '옷', sound: '옷', ja: 'ㅅ・つまるッ' },
      { letter: '물', sound: '물', ja: 'ㄹ・舌を付けるル' },
      { letter: '밤', sound: '밤', ja: 'ㅁ・口をとじるム' },
      { letter: '집', sound: '집', ja: 'ㅂ・口をとじるプ' },
      { letter: '방', sound: '방', ja: 'ㅇ・鼻にぬけるン' },
    ],
    listen: [
      { id: 'hl-19', ko: '물', ja: '水', wrong: ['문', '무', '묵'], note: 'ㄹは、舌の先を上に付けたまま終わります。' },
      { id: 'hl-20', ko: '밥', ja: 'ご飯', wrong: ['밤', '방', '발'], note: '最後に口をとじて、息を止めます。' },
      { id: 'hl-21', ko: '산', ja: '山', wrong: ['상', '삼', '살'], note: 'ㄴは舌の先を付けて「ン」。ㅇは舌を付けず、ㅁは口をとじます。' },
    ],
    read: [
      { id: 'hr-19', ko: '집', ja: '家', wrong: ['짐', '질'] },
      { id: 'hr-20', ko: '옷', ja: '服', wrong: ['온', '올'], note: 'パッチムのㅅは「ス」ではなく、つまる音です。' },
      { id: 'hr-21', ko: '강', ja: '川', wrong: ['감', '각'], note: 'パッチムのㅇは「ン」。文字の頭のㅇだけ、音がありません。' },
    ],
    build: [
      { id: 'hb-19', ko: '사람', ja: '人', parts: ['ㅅ', 'ㅏ', 'ㄹ', 'ㅏ', 'ㅁ'], decoys: ['ㄴ', 'ㅓ'] },
      { id: 'hb-20', ko: '한국', ja: '韓国', parts: ['ㅎ', 'ㅏ', 'ㄴ', 'ㄱ', 'ㅜ', 'ㄱ'], decoys: ['ㅁ', 'ㅗ'] },
      { id: 'hb-21', ko: '안녕하세요', ja: 'こんにちは', parts: ['안', '녕', '하', '세', '요'], decoys: ['한', '여'], note: 'もう、韓国語であいさつが読めます。' },
    ],
  },
];
