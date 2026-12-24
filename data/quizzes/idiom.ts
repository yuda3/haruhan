import { Question } from '../../types';

// 慣用句・ことわざ・四字熟語
export const idiomQuestions: Question[] = [
  {
    id: 200,
    category: 'idiom',
    question: '「발이 넓다」の意味は？',
    options: [
      '顔が広い（知り合いが多い）',
      '足が大きい',
      '歩くのが速い',
      '旅行が好きだ',
    ],
    correctAnswer: 0,
    explanation: '日本語の「顔が広い」を、韓国語では「발（足）」で言います。',
    detailedExplanation:
      '「얼굴이 두껍다（顔が厚い）」は「厚かましい」という意味です。',
  },
  {
    id: 201,
    category: 'idiom',
    question: '「손이 크다」の意味は？',
    options: [
      '気前がいい（たっぷり用意する）',
      '手先が器用だ',
      '力が強い',
      '仕事が速い',
    ],
    correctAnswer: 0,
    explanation: '料理をたくさん作ったり、お金を気前よく使ったりする人に使います。',
    detailedExplanation:
      '「손이 빠르다（手が速い）」は「仕事が速い」です。',
  },
  {
    id: 202,
    category: 'idiom',
    question: '「귀가 얇다」の意味は？',
    options: [
      '人の言うことをすぐ信じる',
      '耳がよく聞こえる',
      '秘密を守れない',
      '聞き取りが苦手だ',
    ],
    correctAnswer: 0,
    explanation: '直訳は「耳が薄い」です。すすめられるとすぐ買ってしまうような人に使います。',
    detailedExplanation:
      '「귀가 밝다（耳が明るい）」は「耳がいい」です。',
  },
  {
    id: 203,
    category: 'idiom',
    question: '「눈이 높다」の意味は？',
    options: [
      '理想が高い',
      '視力がいい',
      '背が高い',
      '目が大きい',
    ],
    correctAnswer: 0,
    explanation: '直訳は「目が高い」です。恋人や物を選ぶ基準が高いときに使います。',
    detailedExplanation:
      '日本語の「お目が高い」のように、よいものを見分けるという意味でも使います。',
  },
  {
    id: 204,
    category: 'idiom',
    question: '「배가 아프다」は「お腹が痛い」のほかに、どんな意味で使う？',
    options: [
      '人をうらやんで、ねたましい',
      'お腹がすいた',
      '腹が立つ',
      '笑いすぎた',
    ],
    correctAnswer: 0,
    explanation: '人がうまくいったのを見て、くやしく思う気持ちを表します。',
    detailedExplanation:
      '「사촌이 땅을 사면 배가 아프다（いとこが土地を買うと腹が痛い）」ということわざがあります。',
  },
  {
    id: 205,
    category: 'idiom',
    question: '「一石二鳥」は韓国語で？',
    options: [
      '일석이조',
      '일취월장',
      '자업자득',
      '작심삼일',
    ],
    correctAnswer: 0,
    explanation: '「一石二鳥」をそのまま韓国語の漢字の音で読みます。',
    detailedExplanation:
      '「일거양득（一挙両得）」も同じ意味です。일취월장(日に日に伸びる)、작심삼일(三日坊主)。',
  },
  {
    id: 206,
    category: 'idiom',
    question: '「自業自得」は韓国語で？',
    options: [
      '자업자득',
      '일석이조',
      '유비무환',
      '비몽사몽',
    ],
    correctAnswer: 0,
    explanation: '「自業自得」をそのまま韓国語の漢字の音で読みます。',
    detailedExplanation:
      '유비무환(備えあれば憂いなし)、비몽사몽(夢うつつ)。',
  },
  {
    id: 207,
    category: 'idiom',
    question: '「유비무환」の意味は？',
    options: [
      '備えあれば憂いなし',
      '終わりよければすべてよし',
      '油断大敵',
      '時は金なり',
    ],
    correctAnswer: 0,
    explanation: '漢字で書くと「有備無患」。準備しておけば心配がない、という意味です。',
    detailedExplanation:
      '韓国では、四字熟語を「사자성어」と言います。',
  },
  {
    id: 221,
    category: 'idiom',
    question: '「간이 크다」の意味は？',
    options: [
      '度胸がある',
      'お酒に強い',
      '食べるのが好きだ',
      '気が小さい',
    ],
    correctAnswer: 0,
    explanation: '直訳は「肝が大きい」です。日本語の「肝が据わっている」に近い言い方です。',
    detailedExplanation:
      '「간이 작다（肝が小さい）」は「気が小さい」です。',
  },
  {
    id: 222,
    category: 'idiom',
    question: '「말이 씨가 된다」の意味は？',
    options: [
      '言ったことが本当になる',
      'うわさがすぐ広がる',
      '言葉より行動が大事だ',
      '話がかみ合わない',
    ],
    correctAnswer: 0,
    explanation: '直訳は「言葉が種になる」です。縁起の悪いことを言った人に「そんなことを言わないで」と使います。',
    detailedExplanation:
      '말(言葉)、씨(種)、되다(なる)。',
  },
  {
    id: 226,
    category: 'idiom',
    question: '「피도 눈물도 없다」の意味は？',
    options: [
      '情け容赦がない',
      '決して泣かない',
      'けがをしない',
      'とても元気だ',
    ],
    correctAnswer: 0,
    explanation: '直訳は「血も涙もない」。日本語と同じ言い方です。',
    detailedExplanation:
      '피(血)、눈물(涙)。',
  },
  {
    id: 227,
    category: 'idiom',
    question: '「소 잃고 외양간 고친다」の意味は？',
    options: [
      '手遅れになってから慌てる',
      '準備は早いほどいい',
      '牛のようにゆっくり進む',
      '物を大切に使う',
    ],
    correctAnswer: 0,
    explanation: '直訳は「牛をなくしてから牛小屋を直す」です。',
    detailedExplanation:
      '소(牛)、잃다(失う)、외양간(牛小屋)、고치다(直す)。',
  },
  {
    id: 228,
    category: 'idiom',
    question: '「낮말은 새가 듣고 밤말은 쥐가 듣는다」の意味は？',
    options: [
      '壁に耳あり、障子に目あり',
      '早起きは三文の徳',
      '猿も木から落ちる',
      '急がば回れ',
    ],
    correctAnswer: 0,
    explanation: '直訳は「昼の話は鳥が聞き、夜の話はネズミが聞く」です。',
    detailedExplanation:
      '낮(昼)、새(鳥)、밤(夜)、쥐(ネズミ)。「猿も木から落ちる」は「원숭이도 나무에서 떨어진다」。',
  },
  {
    id: 2010,
    category: 'idiom',
    question: '「식은 죽 먹기」の意味は？',
    options: [
      'とても簡単なこと',
      'まずい料理',
      '食べすぎること',
      '早起きすること',
    ],
    correctAnswer: 0,
    explanation: '直訳は「冷めたおかゆを食べること」。日本語の「朝飯前」に当たります。',
    detailedExplanation:
      '식다(冷める)、죽(おかゆ)、먹기(食べること)。',
  },
  {
    id: 2011,
    category: 'idiom',
    question: '「티끌 모아 태산」の意味は？',
    options: [
      'ちりも積もれば山となる',
      '山あり谷あり',
      '石の上にも三年',
      '千里の道も一歩から',
    ],
    correctAnswer: 0,
    explanation: '直訳は「ちりを集めて大きな山」です。少しずつ貯金するときなどに使います。',
    detailedExplanation:
      '티끌(ちり)、모으다(集める)、태산(大きな山)。',
  },
  {
    id: 2012,
    category: 'idiom',
    question: '「그림의 떡」の意味は？',
    options: [
      'ほしくても手に入らないもの',
      '見た目のきれいな料理',
      '絵が上手な人',
      'すぐになくなるもの',
    ],
    correctAnswer: 0,
    explanation: '直訳は「絵の中の餅」。日本語の「高嶺の花」に近い言い方です。',
    detailedExplanation:
      '「絵に描いた餅」は「実現しない計画」の意味で使いますが、韓国語は「手が届かないもの」を言います。',
  },
  {
    id: 2013,
    category: 'idiom',
    question: '「입이 무겁다」の意味は？',
    options: [
      '口が堅い（秘密を守る）',
      '食欲がない',
      '話すのが苦手だ',
      '口が悪い',
    ],
    correctAnswer: 0,
    explanation: '直訳は「口が重い」です。日本語の「口が重い」は「無口だ」ですが、韓国語では「秘密を守る」という意味でよく使います。',
    detailedExplanation:
      '反対は「입이 가볍다（口が軽い）」。',
  },
  {
    id: 2014,
    category: 'idiom',
    question: '「눈치가 빠르다」の意味は？',
    options: [
      '察しがいい',
      '目がいい',
      '足が速い',
      'せっかちだ',
    ],
    correctAnswer: 0,
    explanation: '「눈치」は、その場の様子や相手の気持ちを読み取る力のことです。',
    detailedExplanation:
      '「눈치가 없다」は「空気が読めない」、「눈치를 보다」は「顔色をうかがう」です。',
  },
  {
    id: 2015,
    category: 'idiom',
    question: '「가는 말이 고와야 오는 말이 곱다」の意味は？',
    options: [
      'やさしく話せば、やさしい言葉が返ってくる',
      '口は災いのもとだ',
      'よく知らないことは言わない',
      '言葉より態度が大切だ',
    ],
    correctAnswer: 0,
    explanation: '直訳は「行く言葉がきれいでこそ、来る言葉もきれいだ」です。',
    detailedExplanation:
      '가는 말(かける言葉)、오는 말(返ってくる言葉)、곱다(きれいだ)。',
  },
  {
    id: 2016,
    category: 'idiom',
    question: '「시간 가는 줄 모르다」の意味は？',
    options: [
      '時間がたつのを忘れる',
      '時間に遅れる',
      '時計を持っていない',
      '時間を守らない',
    ],
    correctAnswer: 0,
    explanation: '楽しくて夢中になっているときに使います。',
    detailedExplanation:
      '예: 이야기하느라 시간 가는 줄 몰랐어요(話に夢中で、時間がたつのを忘れました)。',
  },
  {
    id: 2017,
    category: 'idiom',
    question: '「작심삼일」の意味は？',
    options: [
      '三日坊主',
      '三人寄れば文殊の知恵',
      '三日に一度',
      '三度目の正直',
    ],
    correctAnswer: 0,
    explanation: '漢字で書くと「作心三日」。決心が三日しか続かないことです。',
    detailedExplanation:
      '韓国語の勉強は、一日5分でも続けることが大切です。',
  },
];
