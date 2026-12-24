import { Question } from '../../../types';

export const vliveQuestions: Question[] = [
  // === BEGINNER: 超基本フレーズ (10問) ===
  
  {
    id: 300,
    category: 'vlive',
    difficulty: 'beginner',
    question: 'ライブ配信を始めるときの「みなさん、こんにちは」は？',
    options: [
      '여러분 안녕하세요',
      '여러분 안녕히 계세요',
      '여러분 잘 자요',
      '여러분 수고하셨습니다',
    ],
    correctAnswer: 0,
    explanation: '「여러분」は「みなさん」です。',
    detailedExplanation:
      '안녕히 계세요(さようなら)、잘 자요(おやすみなさい)、수고하셨습니다(お疲れさまでした)。',
    context: 'V LIVE',
    usage: 'greeting',
    frequency: 'extremely_high',
    formality: 'polite',
  },

  {
    id: 301,
    category: 'vlive',
    difficulty: 'beginner',
    question: '2週間ぶりの配信で「久しぶりです」と言うときは？',
    options: [
      '오랜만이에요',
      '처음 뵙겠습니다',
      '다녀오겠습니다',
      '어서 오세요',
    ],
    correctAnswer: 0,
    explanation: '「오랜만이에요」は「久しぶりです」の自然な表現です。',
    detailedExplanation:
      'もっとていねいに言うなら「오랜만입니다」、友達には「오랜만이야」です。처음 뵙겠습니다(はじめまして)。',
    context: 'V LIVE',
    frequency: 'very_high',
    usage: 'greeting',
    formality: 'polite'
  },

  {
    id: 302,
    category: 'vlive',
    difficulty: 'beginner',
    question: 'ツアーでしばらく会えなかったファンに「会いたかったです」と言うときは？',
    options: [
      '보고 싶었어요',
      '보고 있었어요',
      '보여 줬어요',
      '보고 싶지 않아요',
    ],
    correctAnswer: 0,
    explanation: '「会いたい」は「보고 싶다」。「보다（見る）」を使います。',
    detailedExplanation:
      '「만나고 싶었어요」も正しい文ですが、恋しい気持ちを伝えるときは「보고 싶었어요」がよく使われます。',
    context: 'V LIVE',
    emotion: 'longing',
    frequency: 'extremely_high',
    usage: 'greeting',
  },

  {
    id: 303,
    category: 'vlive',
    difficulty: 'beginner',
    question: '配信でファンに「元気でしたか？」と聞くときは？',
    options: [
      '잘 지냈어요?',
      '잘 잤어요?',
      '잘 먹었어요?',
      '잘 들려요?',
    ],
    correctAnswer: 0,
    explanation: '「잘 지내다」は「元気に過ごす」です。',
    detailedExplanation:
      '잘 잤어요?(よく眠れましたか？)、잘 들려요?(よく聞こえますか？)。「어떻게 지냈어요?（どう過ごしていましたか？）」もよく使います。',
    context: 'V LIVE',
    usage: 'conversation',
    frequency: 'extremely_high',
    formality: 'polite'
  },

  {
    id: 304,
    category: 'vlive',
    difficulty: 'beginner',
    questionJa: '食べ放送の開始',
    question: 'チキンを食べながらライブ配信を始める時の決まり文句は？',
    options: [
      '식사 시작합니다',           // フォーマルすぎ・ビジネス風
      '먹방 시작!',                // ← 正解
      '이제 먹어요',               // 普通すぎ・インパクトなし
      '음식을 먹겠습니다'          // 過度に丁寧・不自然
    ],
    correctAnswer: 1,
    explanation: '「먹방」は「먹는 방송（食べる放送）」を縮めた言葉です。',
    detailedExplanation:
      '먹다(食べる)、방송(放送)、시작(始まり・スタート)。',
    context: 'V LIVE',
    usage: 'mukbang',
    frequency: 'very_high',
  },

  {
    id: 305,
    category: 'vlive',
    difficulty: 'beginner',
    questionJa: '最近の出来事を聞く',
    question: 'ライブ配信でファンに「最近何してた？」と気軽に聞く表現は？',
    options: [
      '요즘 뭐 했어요?',
      '요즘 뭐 봐요?',
      '지금 뭐 해요?',
      '무슨 일 있었어요?',
    ],
    correctAnswer: 0,
    explanation: '「요즘」は「最近」、「뭐 했어요?」は「何をしていましたか？」です。',
    detailedExplanation:
      '지금 뭐 해요?(今、何をしていますか？)、무슨 일 있었어요?(何かあったんですか？)。',
    context: 'V LIVE',
    usage: 'conversation',
    frequency: 'very_high',
    formality: 'casual'
  },

  {
    id: 306,
    category: 'vlive',
    difficulty: 'beginner',
    question: '夜中の配信で「眠いです」と言うときは？',
    options: [
      '졸려요',
      '놀라요',
      '심심해요',
      '배불러요',
    ],
    correctAnswer: 0,
    explanation: '「졸리다」は「眠い」です。',
    detailedExplanation:
      '놀라다(驚く)、심심하다(退屈だ)、배부르다(お腹がいっぱいだ)。「피곤해요」は「疲れました」です。',
    context: 'V LIVE',
    frequency: 'high',
    usage: 'conversation',
  },

  {
    id: 307,
    category: 'vlive',
    difficulty: 'beginner',
    questionJa: 'お腹が空いた',
    question: '夕食前のライブ配信で「お腹空いた」と言う最も自然な表現は？',
    options: [
      '배고파요',
      '배불러요',
      '배 아파요',
      '목말라요',
    ],
    correctAnswer: 0,
    explanation: '「배고파요」が「お腹空いた」の基本表現です。',
    detailedExplanation:
      '배불러요(お腹いっぱいです)、배 아파요(お腹が痛いです)、목말라요(のどがかわきました)。友達には「배고파」。',
    context: 'V LIVE',
    frequency: 'very_high',
    usage: 'conversation',
    formality: 'polite'
  },

  {
    id: 308,
    category: 'vlive',
    difficulty: 'beginner',
    question: '配信の終わりに「見てくださってありがとうございます」と言うときは？',
    options: [
      '봐주셔서 감사합니다',
      '들어 주셔서 감사합니다',
      '기다려 주셔서 감사합니다',
      '도와주셔서 감사합니다',
    ],
    correctAnswer: 0,
    explanation: '「보다（見る）」＋「아/어 주셔서（〜てくださって）」です。',
    detailedExplanation:
      '듣다(聴く)→들어 주셔서、기다리다(待つ)→기다려 주셔서、돕다(手伝う)→도와주셔서。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'extremely_high',
    formality: 'polite',
  },

  {
    id: 309,
    category: 'vlive',
    difficulty: 'beginner',
    question: '配信の終わりに「また来ますね」と言うときは？',
    options: [
      '또 올게요',
      '이제 갈게요',
      '먼저 잘게요',
      '벌써 왔어요',
    ],
    correctAnswer: 0,
    explanation: '「또」は「また」、「올게요」は「来ますね」です。',
    detailedExplanation:
      '이제 갈게요(もう行きますね)、먼저 잘게요(先に寝ますね)、벌써 왔어요(もう来ました)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'extremely_high',
    formality: 'polite'
  },

  // === INTERMEDIATE: 文脈による使い分け (15問) ===

  {
    id: 310,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '配信で「コメントをたくさん読みますね」と言うときは？',
    options: [
      '댓글 많이 읽을게요',
      '댓글 많이 써 주세요',
      '댓글 못 읽었어요',
      '댓글이 안 보여요',
    ],
    correctAnswer: 0,
    explanation: '「댓글」はコメント、「읽을게요」は「読みますね」です。',
    detailedExplanation:
      '쓰다(書く)、못 읽었어요(読めませんでした)、안 보여요(見えません)。',
    context: 'V LIVE',
    usage: 'interaction',
    frequency: 'very_high',
    formality: 'polite'
  },

  {
    id: 311,
    category: 'vlive',
    difficulty: 'intermediate',
    question: 'Q&Aを始めるとき、「質問に答えますね」は？',
    options: [
      '질문에 답할게요',
      '질문이 있어요',
      '질문을 못 봤어요',
      '질문이 어려워요',
    ],
    correctAnswer: 0,
    explanation: '「질문」は質問、「답하다」は「答える」です。',
    detailedExplanation:
      '「質問を受け付けますね」なら「질문 받을게요」と言います。',
    context: 'V LIVE',
    usage: 'QA',
    frequency: 'high',
    formality: 'polite'
  },

  {
    id: 312,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '配信で「何が見たいですか？」と聞くときは？',
    options: [
      '뭐 보고 싶어요?',
      '뭐 먹고 싶어요?',
      '누구 보고 싶어요?',
      '뭐 보고 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「뭐」は「何」、「보고 싶어요?」は「見たいですか？」です。',
    detailedExplanation:
      '누구(誰)、보고 있어요?(見ていますか？)。「보고 싶어요」は、人に使うと「会いたいです」になります。',
    context: 'V LIVE',
    usage: 'interaction',
    frequency: 'high',
    formality: 'polite'
  },

  {
    id: 313,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '「今日はダンス練習を見せますね」は？',
    options: [
      '오늘 안무 연습 보여줄게요',
      '내일 안무 연습 보여줄게요',
      '오늘 안무 연습 끝났어요',
      '오늘 안무 연습 못 했어요',
    ],
    correctAnswer: 0,
    explanation: '「안무」は「振り付け」、「보여줄게요」は「見せますね」です。',
    detailedExplanation:
      '연습(練習)、끝나다(終わる)、못 했어요(できませんでした)。',
    context: 'V LIVE',
    usage: 'announcement',
    frequency: 'high',
    formality: 'casual'
  },

  {
    id: 314,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '久しぶりの配信で「最近忙しかったです」と言うときは？',
    options: [
      '요즘 바빴어요',
      '요즘 심심했어요',
      '요즘 한가했어요',
      '요즘 잘 잤어요',
    ],
    correctAnswer: 0,
    explanation: '「바쁘다（忙しい）」は「바빴어요」になります。',
    detailedExplanation:
      '심심하다(退屈だ)、한가하다(ひまだ)。',
    context: 'V LIVE',
    usage: 'update',
    frequency: 'very_high',
    formality: 'polite'
  },

  {
    id: 315,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '「もうすぐカムバックします」は？',
    options: [
      '곧 컴백해요',
      '벌써 컴백했어요',
      '곧 끝나요',
      '방금 시작했어요',
    ],
    correctAnswer: 0,
    explanation: '「곧」は「もうすぐ」です。',
    detailedExplanation:
      '벌써(もう・すでに)、방금(たった今)、끝나다(終わる)。「컴백」は、新しい曲を出して活動を始めることを言います。',
    context: 'V LIVE',
    usage: 'announcement',
    frequency: 'high',
    emotion: 'excited',
  },

  {
    id: 316,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '活動を休む前に「すぐに戻ってきますね」と言うときは？',
    options: [
      '곧 돌아올게요',
      '곧 일어날게요',
      '벌써 돌아왔어요',
      '천천히 돌아볼게요',
    ],
    correctAnswer: 0,
    explanation: '「돌아오다」は「戻ってくる」です。',
    detailedExplanation:
      '일어나다(起きる)、돌아보다(振り返る)。',
    context: 'V LIVE',
    usage: 'announcement',
    frequency: 'high',
    emotion: 'excited'
  },

  {
    id: 317,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '体調を心配するファンに「元気です、心配しないでください」と言うときは？',
    options: [
      '건강해요, 걱정 마세요',
      '아파요, 병원에 가요',
      '피곤해요, 쉬고 싶어요',
      '괜찮아요? 걱정했어요',
    ],
    correctAnswer: 0,
    explanation: '「걱정 마세요」は「걱정하지 마세요（心配しないでください）」の短い形です。',
    detailedExplanation:
      '건강하다(健康だ)、피곤하다(疲れている)、쉬다(休む)。',
    context: 'V LIVE',
    usage: 'reassurance',
    frequency: 'high',
    emotion: 'caring'
  },

  {
    id: 318,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '「いつも応援してくれてありがとう」は？',
    options: [
      '항상 응원해 줘서 고마워요',
      '항상 기다려 줘서 고마워요',
      '항상 도와줘서 고마워요',
      '항상 웃어 줘서 고마워요',
    ],
    correctAnswer: 0,
    explanation: '「응원하다」は「応援する」です。',
    detailedExplanation:
      '기다리다(待つ)、돕다(手伝う)、웃다(笑う)。',
    context: 'V LIVE',
    usage: 'gratitude',
    frequency: 'extremely_high',
    emotion: 'grateful',
    formality: 'polite'
  },

  {
    id: 319,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '短い配信になって「長くできなくてごめんなさい」と言うときは？',
    options: [
      '오래 못 해서 미안해요',
      '늦게 와서 미안해요',
      '자주 못 와서 미안해요',
      '오래 기다리게 해서 미안해요',
    ],
    correctAnswer: 0,
    explanation: '「오래」は「長い間」、「못 해서」は「できなくて」です。',
    detailedExplanation:
      '늦게 와서(遅く来て)、자주 못 와서(なかなか来られなくて)、기다리게 해서(待たせて)。',
    context: 'V LIVE',
    usage: 'apology',
    frequency: 'medium',
    formality: 'polite'
  },

  {
    id: 320,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '配信の終わりに「そろそろ行きますね」と言うときは？',
    options: [
      '이제 가볼게요',
      '이제 시작할게요',
      '이제 먹어볼게요',
      '이제 들어볼게요',
    ],
    correctAnswer: 0,
    explanation: '「가볼게요」は「そろそろ失礼しますね」というやわらかい言い方です。',
    detailedExplanation:
      '友達や同僚と別れるときにも使えます。시작하다(始める)、먹어보다(食べてみる)、들어보다(聴いてみる)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'extremely_high',
    formality: 'casual'
  },

  {
    id: 321,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '「今日はここまでにしますね」は？',
    options: [
      '오늘은 여기까지 할게요',
      '오늘은 여기서 시작할게요',
      '내일은 여기로 올게요',
      '오늘은 끝까지 볼게요',
    ],
    correctAnswer: 0,
    explanation: '「여기까지」は「ここまで」です。',
    detailedExplanation:
      '授業や会議の終わりにも使える言い方です。끝까지(最後まで)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'extremely_high',
    formality: 'casual',
  },

  {
    id: 322,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '「健康に気をつけてください」は？',
    options: [
      '건강 챙기세요',
      '짐 챙기세요',
      '건강해졌어요',
      '건강해 보여요',
    ],
    correctAnswer: 0,
    explanation: '「챙기다」は「大事にする、きちんとする」という意味です。',
    detailedExplanation:
      '짐 챙기세요(荷物を忘れないでください)、건강해졌어요(元気になりました)、건강해 보여요(元気そうに見えます)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'high',
    emotion: 'caring',
    formality: 'polite'
  },

  {
    id: 323,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '夜中の配信の終わりに「おやすみなさい」と言うときは？',
    options: [
      '잘 자요',
      '잘 가요',
      '잘 먹어요',
      '잘 봐요',
    ],
    correctAnswer: 0,
    explanation: '「자다」は「寝る」です。',
    detailedExplanation:
      '目上の人には「안녕히 주무세요」と言います。잘 가요(さようなら)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'high',
    formality: 'polite',
  },

  {
    id: 324,
    category: 'vlive',
    difficulty: 'intermediate',
    question: '配信の終わりに「また会いましょう」と言うときは？',
    options: [
      '또 만나요',
      '또 먹어요',
      '먼저 만나요',
      '다 만났어요',
    ],
    correctAnswer: 0,
    explanation: '「또」は「また」、「만나요」は「会いましょう」です。',
    detailedExplanation:
      '「또 봐요」もよく使います。먼저(先に)、다(全部)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'extremely_high',
    formality: 'polite'
  },

  // === ADVANCED: ニュアンス・個性 (5問) ===

  {
    id: 325,
    category: 'vlive',
    difficulty: 'advanced',
    question: '「すごく愛しています」は？',
    options: [
      '많이 사랑해요',
      '많이 서운해요',
      '많이 미안해요',
      '많이 떨려요',
    ],
    correctAnswer: 0,
    explanation: '「많이（たくさん）」をつけて、気持ちの大きさを伝えます。',
    detailedExplanation:
      '서운하다(さびしい・残念だ)、떨리다(緊張する)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'extremely_high',
    emotion: 'love',
    formality: 'polite',
  },

  {
    id: 326,
    category: 'vlive',
    difficulty: 'advanced',
    question: '次の配信日を聞かれて「まだ分かりません」と答えるときは？',
    options: [
      '아직 모르겠어요',
      '벌써 알았어요',
      '이미 정했어요',
      '아직 못 봤어요',
    ],
    correctAnswer: 0,
    explanation: '「아직」は「まだ」です。「모르겠어요」は「모르다（分からない）」をやわらかくした言い方です。',
    detailedExplanation:
      '이미(もう・すでに)、정하다(決める)、못 봤어요(見られませんでした)。',
    context: 'V LIVE',
    usage: 'response',
    frequency: 'medium',
    formality: 'polite'
  },

  {
    id: 327,
    category: 'vlive',
    difficulty: 'advanced',
    question: '「忙しいけど、ちょっと来ました」は？',
    options: [
      '바쁘지만 잠깐 왔어요',
      '바빠서 못 왔어요',
      '바쁘지만 오래 할게요',
      '안 바빠서 왔어요',
    ],
    correctAnswer: 0,
    explanation: '「바쁘지만（忙しいけど）」＋「잠깐（ちょっと）」＋「왔어요（来ました）」です。',
    detailedExplanation:
      '바빠서(忙しくて)、오래(長く)、안 바빠서(忙しくないので)。',
    context: 'V LIVE',
    usage: 'promise',
    frequency: 'medium',
    emotion: 'happy',
    formality: 'casual'
  },

  {
    id: 328,
    category: 'vlive',
    difficulty: 'advanced',
    question: '「もう少しだけ待ってください」は？',
    options: [
      '조금만 기다려 주세요',
      '조금만 도와주세요',
      '조금만 쉬어 주세요',
      '그만 기다려 주세요',
    ],
    correctAnswer: 0,
    explanation: '「조금만」は「少しだけ」です。',
    detailedExplanation:
      '돕다(手伝う)、쉬다(休む)、그만(もうやめて)。',
    context: 'V LIVE',
    usage: 'request',
    frequency: 'high',
    emotion: 'longing',
    formality: 'polite',
  },

  {
    id: 329,
    category: 'vlive',
    difficulty: 'advanced',
    question: '「これからもよろしくお願いします」は？',
    options: [
      '앞으로도 잘 부탁해요',
      '앞으로도 잘 지내요',
      '지금까지 고마웠어요',
      '다음에는 잘할게요',
    ],
    correctAnswer: 0,
    explanation: '「앞으로도」は「これからも」です。',
    detailedExplanation:
      'もっとていねいに言うなら「잘 부탁드려요」。지금까지(今まで)、다음에는(次は)。',
    context: 'V LIVE',
    usage: 'closing',
    frequency: 'very_high',
    emotion: 'moved',
    formality: 'polite',
  }
];