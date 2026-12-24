import { Question } from '../../../types';

export const reactionsQuestions: Question[] = [
  // 驚き・感動 (7問)
  {
    id: 500,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '驚いた時',
    question: '予想外のことに驚いて「えっ...」と言葉を失う時の感嘆詞は？',
    options: [
      '참...',                   // 呆れた時、残念な時
      '헐...',                   // ← 正解 (驚き、呆れ、感嘆)
      '어머...',                 // おやまあ（少し女性的・年配）
      '저런...'                  // おやまあ（同情）
    ],
    correctAnswer: 1,
    explanation: '「헐(Hul)」は驚きや呆れを表す最も代表的なスラングです。',
    detailedExplanation: '良い意味でも悪い意味でも、予想外のことが起きた時に反射的に出ます。若者やアイドルが最もよく使います。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'surprise'
  },
  {
    id: 501,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: 'すごい',
    question: '「すごい！」「やばい！」と感嘆する時の定番フレーズは？',
    options: [
      '대성공!',                 // 「大成功」ビジネス・企画
      '대박!',                   // ← 正解
      '거대!',                   // 「巨大」サイズが大きい
      '위대!'                    // 「偉大」偉人など
    ],
    correctAnswer: 1,
    explanation: '「대박(テバッ)」は「すごい、やばい、大当たり」を意味する必須単語です。',
    detailedExplanation: '元々は「大当たり」という意味ですが、今は良いこと全般に対する感嘆詞として定着しています。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'surprise'
  },
  {
    id: 502,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '感動した',
    question: 'ファンのイベントなどに感動して「感動しました」と言う時は？',
    options: [
      '감동받았어요',
      '상처받았어요',
      '선물받았어요',
      '사랑받았어요',
    ],
    correctAnswer: 0,
    explanation: '「감동받았어요(感動を受けました)」が最も自然な表現です。',
    detailedExplanation: '감격(感激)はより格式高い場や、涙が出るほど大きな出来事に使います。日常的な感動は감동받았어요がベスト。',
    usage: 'reaction',
    frequency: 'very_high',
    emotion: 'moved'
  },
  {
    id: 503,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '可愛い',
    question: '愛嬌を見て「可愛すぎる！」と叫ぶ時の表現は？',
    options: [
      '귀여움!',                 // 名詞「可愛さ」
      '귀여워!',                 // ← 正解
      '가련해!',                 // 「可憐だ/哀れだ」古い・同情
      '유아적이야!'              // 「幼児的だ」分析・批判
    ],
    correctAnswer: 1,
    explanation: '「귀여워!(キヨウォ)」が最も一般的です。',
    detailedExplanation: '独り言のように「아 진짜 귀여워(あーマジで可愛い)」と言うのが定番です。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'happy'
  },
  {
    id: 504,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: 'かっこいい',
    question: 'パフォーマンスを見て「かっこいい！」と言う時は？',
    options: [
      '멋져요!',
      '예뻐요!',
      '무서워요!',
      '맛있어요!',
    ],
    correctAnswer: 0,
    explanation: '「멋져요(モッチョヨ)」が外見や行動を褒める最高の言葉です。',
    detailedExplanation: '멋있다/멋지다は、顔だけでなくダンスや振る舞い、服装など全てが「イケてる」時に使えます。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'happy'
  },
  {
    id: 505,
    category: 'reactions',
    difficulty: 'intermediate',
    questionJa: '泣きそう',
    question: '感情が込み上げて「泣きそう（グッとくる）」という表現は？',
    options: [
      '울컥해요',
      '심심해요',
      '어색해요',
      '답답해요',
    ],
    correctAnswer: 0,
    explanation: '「울컥해요(ウルコケヨ)」は、急に涙が出そうになる瞬間を表します。',
    detailedExplanation: '実際に泣く前の「グッとくる」「こみ上げる」というニュアンスで、感動的な場面で頻繁に使われます。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'moved'
  },
  {
    id: 506,
    category: 'reactions',
    difficulty: 'intermediate',
    questionJa: '心が温かい',
    question: '「心が温かくなります（ほっこりする）」という表現は？',
    options: [
      '마음이 훈훈해요',
      '마음이 급해요',
      '마음이 무거워요',
      '마음이 아파요',
    ],
    correctAnswer: 0,
    explanation: '「훈훈하다(フヌナダ)」が「ほのぼのする、温かい」というニュアンスです。',
    detailedExplanation:
      '心が温まる話を聞いたときに使います。마음이 급하다(気持ちが焦る)、무겁다(重い)、아프다(痛い)。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'moved'
  },

  // 喜び・興奮 (7問)
  {
    id: 507,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: 'すごく嬉しい',
    question: '「空を飛ぶほど嬉しい」という意味の慣用表現は？',
    options: [
      '날아가고 싶어요',           // 「飛んでいきたいです」
      '날아갈 것 같아요',          // ← 正解 (飛んでいきそう)
      '비행 중이에요',             // 「飛行中です」
      '공중부양해요'               // 「空中浮遊します」オカルト
    ],
    correctAnswer: 1,
    explanation: '「날아갈 것 같아요(ナラガル コッ カタヨ)」は嬉しさのあまり体が軽くなる様子を表します。',
    detailedExplanation: '「기분이 날아갈 것 같아(気分が飛んでいきそう＝最高だ)」の形でよく使われます。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'happy'
  },
  {
    id: 508,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '幸せ',
    question: '「とても幸せです」の強調表現として自然なのは？',
    options: [
      '너무 행복해요',
      '조금 행복해요',
      '다시 행복해요',
      '아직 행복해요',
    ],
    correctAnswer: 0,
    explanation: '「너무(ノム)」を付けるのが最も一般的です。',
    detailedExplanation: '「너무너무 행복해요」のように重ねて使うことも多いです。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'happy'
  },
  {
    id: 509,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '楽しい！',
    question: 'テンションが上がって「楽しい！ノリノリだ！」という時は？',
    options: [
      '신나요!',
      '지쳐요!',
      '졸려요!',
      '떨려요!',
    ],
    correctAnswer: 0,
    explanation: '「신나요!(シンナヨ)」はワクワクして体が動くような楽しさを表します。',
    detailedExplanation:
      'ライブや遊園地などで、気分が盛り上がったときに使います。지치다(疲れる)、졸리다(眠い)、떨리다(緊張する)。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'happy'
  },
  {
    id: 510,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '最高',
    question: '親指を立てながら「最高！」と言う時の表現は？',
    options: [
      '최고!',
      '최초!',
      '최신!',
      '최소!',
    ],
    correctAnswer: 0,
    explanation: '「최고(チェゴ)」が最も一般的です。',
    detailedExplanation: '「우리 아미 최고!(ウリARMY最高！)」のように、ファンやメンバーを称える時に使います。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'happy'
  },
  {
    id: 511,
    category: 'reactions',
    difficulty: 'intermediate',
    questionJa: '夢みたい',
    question: '良いことがあって「夢みたいです」と言う時は？',
    options: [
      '꿈만 같아요',
      '꿈을 꿨어요',
      '꿈이 많아요',
      '꿈에서 깼어요',
    ],
    correctAnswer: 0,
    explanation: '「꿈만 같아요(クムマン カタヨ)」は「ただ夢のようだ」という感極まった表現です。',
    detailedExplanation: '1位を獲った時や、大きな会場でコンサートをした時などに使われます。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'surprise'
  },
  {
    id: 512,
    category: 'reactions',
    difficulty: 'intermediate',
    question: '驚いて「信じられません（実感がわきません）」と言うときは？',
    options: [
      '믿기지 않아요',
      '잊히지 않아요',
      '보이지 않아요',
      '믿고 있어요',
    ],
    correctAnswer: 0,
    explanation: '「믿기지 않아요(ミッキジ アナヨ)」は、現実だと思えないほど驚いているニュアンスです。',
    detailedExplanation: '「믿을 수 없어요」も使えますが、「믿기지 않아요」の方が「実感が湧かない」というニュアンスが強いです。',
    usage: 'reaction',
    frequency: 'very_high',
    emotion: 'surprise'
  },
  {
    id: 513,
    category: 'reactions',
    difficulty: 'intermediate',
    questionJa: '鳥肌',
    question: '歌が上手すぎて「鳥肌が立った」と言う時は？',
    options: [
      '소름 돋았어요',
      '눈물 났어요',
      '목 쉬었어요',
      '힘 빠졌어요',
    ],
    correctAnswer: 0,
    explanation: '「소름(ソルム)」が圧倒的な実力や感動に対する「鳥肌」です。',
    detailedExplanation: '닭살(鳥肌)は、カップルのイチャイチャを見て「うわ〜寒い」となる時によく使います。感動の場合は「소름」が適切です。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'surprise'
  },

  // その他のリアクション (6問)
  {
    id: 514,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '本当に？',
    question: '驚いて「本当に？（マジで？）」と聞くカジュアルな表現は？',
    options: [
      '실화냐?',                  // ← 正解 (ネットスラング的な「マジ？」)
      '사실입니까?',              // 「事実ですか？」尋問
      '진상입니까?',              // 「真相ですか？」事件
      '참말이오?'                 // 「誠か？」時代劇・老人
    ],
    correctAnswer: 0,
    explanation: '「실화냐?(シラニャ？)」は「これ実話？＝マジ？」というニュアンスの流行語です。',
    detailedExplanation: '「이거 실화냐?(これマジ？)」はバラエティやSNSで非常によく使われます。丁寧に言うなら「진짜예요?」です。',
    usage: 'reaction',
    frequency: 'very_high',
    emotion: 'surprise'
  },
  {
    id: 515,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: 'やばい・狂ってる',
    question: 'かっこよすぎて「おかしくなりそう（やばい）」というスラングは？',
    options: [
      '미쳤다',
      '지쳤다',
      '다쳤다',
      '망쳤다',
    ],
    correctAnswer: 0,
    explanation: '「미쳤다(ミチョッタ)」は直訳すると「狂った」ですが、今は「最高・やばい」の意味で褒め言葉として使います。',
    detailedExplanation: '「미모 미쳤다(美貌がやばい)」「노래 미쳤다(歌がやばい)」のように使います。',
    usage: 'reaction',
    frequency: 'extremely_high',
    emotion: 'surprise'
  },
  {
    id: 516,
    category: 'reactions',
    difficulty: 'beginner',
    questionJa: '面白い',
    question: '相手が面白いことをして「ウケる（笑える）」と言う時は？',
    options: [
      '우습다',                   // 「滑稽だ・みすぼらしい」嘲笑
      '웃기다',                   // ← 正解
      '가소롭다',                 // 「片腹痛い」見下す
      '흥미롭다'                  // 「興味深い」学術的
    ],
    correctAnswer: 1,
    explanation: '「웃기다(ウッキダ)」は人を笑わせる面白さを指します。',
    detailedExplanation: '우습다は「バカにしている」ニュアンスが含まれることがあるので注意が必要です。「진짜 웃겨(マジウケる)」のように使います。',
    usage: 'reaction',
    frequency: 'very_high',
    emotion: 'happy'
  },
  {
    id: 517,
    category: 'reactions',
    difficulty: 'intermediate',
    questionJa: '胸がいっぱい',
    question: '感動で「胸がいっぱいです（あふれそうです）」は？',
    options: [
      '벅차올라요',               // ← 正解
      '체했어요',                 // 「胃もたれしました」
      '숨이 막혀요',              // 「息が詰まります」苦しい
      '답답해요'                  // 「もどかしい・息苦しい」
    ],
    correctAnswer: 0,
    explanation: '「벅차오르다(ポッチャオルダ)」は感動が内側から湧き上がってくる様子です。',
    detailedExplanation: '숨이 막히다は物理的に息苦しいか、雰囲気が気まずい時に使います。感動の場合は벅차올라요。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'moved'
  },
  {
    id: 518,
    category: 'reactions',
    difficulty: 'intermediate',
    questionJa: '心に響く',
    question: '歌詞や言葉が「心に響きました（届きました）」は？',
    options: [
      '마음에 와 닿았어요',
      '마음에 안 들었어요',
      '마음이 바뀌었어요',
      '마음을 정했어요',
    ],
    correctAnswer: 0,
    explanation: '「와 닿다(来て触れる＝届く)」が心に響くという表現です。',
    detailedExplanation: '「가사가 마음에 와 닿았어요(歌詞が心に響きました)」は感想を伝える時の定番フレーズです。',
    usage: 'reaction',
    frequency: 'high',
    emotion: 'moved'
  },
  {
    id: 519,
    category: 'reactions',
    difficulty: 'advanced',
    questionJa: '言葉が出ない',
    question: 'あまりの感動や驚きで「言葉が出ない（言葉に詰まる）」は？',
    options: [
      '말문이 막혀요',
      '길이 막혀요',
      '코가 막혀요',
      '목이 막혀요',
    ],
    correctAnswer: 0,
    explanation: '「말문이 막히다(言葉の門が塞がる)」は、言葉が出てこない状態を表す慣用句です。',
    detailedExplanation: '「너무 좋아서 말문이 막혀요(良すぎて言葉が出ません)」のように使います。',
    usage: 'reaction',
    frequency: 'medium',
    emotion: 'moved'
  }
];