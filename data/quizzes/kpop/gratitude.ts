import { Question } from '../../../types';

export const kpopGratitudeQuestions: Question[] = [
  // === BEGINNER: 基本の感謝表現 (8問) ===
  
  {
    id: 400,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    question: '「ありがとうございます」は韓国語で？',
    options: [
      '감사합니다',
      '축하합니다',
      '미안합니다',
      '반갑습니다',
    ],
    correctAnswer: 0,
    explanation: '「감사합니다」は、いつでも使えるお礼の言葉です。',
    detailedExplanation:
      '축하합니다(おめでとうございます)、미안합니다(すみません)、반갑습니다(お会いできてうれしいです)。親しみをこめるなら「고마워요」。',
    context: 'V LIVE',
    usage: 'gratitude',
    frequency: 'extremely_high',
    formality: 'polite',
  },

  {
    id: 401,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    question: '「本当にありがとうございます」は？',
    options: [
      '정말 감사합니다',
      '정말 축하합니다',
      '정말 죄송합니다',
      '정말 반갑습니다',
    ],
    correctAnswer: 0,
    explanation: '「정말」は「本当に」です。',
    detailedExplanation:
      '「진짜 감사합니다」とも言います。「진짜」のほうが、くだけた感じになります。',
    usage: 'gratitude',
    frequency: 'extremely_high',
    emotion: 'grateful',
    context: 'SNS',
    formality: 'polite'
  },

  {
    id: 402,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    question: '「たくさん愛してくださってありがとうございます」は？',
    options: [
      '많이 사랑해 주셔서 감사합니다',
      '많이 기다려 주셔서 감사합니다',
      '많이 도와주셔서 감사합니다',
      '많이 불러 주셔서 감사합니다',
    ],
    correctAnswer: 0,
    explanation: '「사랑하다（愛する）」＋「아/어 주셔서（〜てくださって）」です。',
    detailedExplanation:
      '作品や歌をたくさん楽しんでもらったときの、お礼の決まり文句です。',
    usage: 'gratitude',
    frequency: 'very_high',
    context: 'concert',
    formality: 'polite'
  },

  {
    id: 403,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    questionJa: '継続的な感謝',
    question: 'デビュー記念日に「いつもありがとうございます」と伝える時は？',
    options: [
      '가끔 감사합니다',           // (오답: たまに)
      '항상 감사합니다',           // 정답
      '잠깐 감사합니다',           // (오답: しばらく/少しの間)
      '이따가 감사합니다'          // (오답: あとで)
    ],
    correctAnswer: 1,
    explanation: '「항상（いつも・常に）」を使います。「늘（いつも）」も同じ意味でよく使われます。',
    detailedExplanation: '長期間応援してくれているファンへの感謝を伝える際の必須単語です。',
    usage: 'gratitude',
    frequency: 'extremely_high',
    context: 'V LIVE',
    formality: 'polite',
  },

  {
    id: 404,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    questionJa: '心がいっぱい',
    question: '1位の感想で「感謝の気持ちでいっぱいです」と言う時は？',
    options: [
      '감사한 마음이 가득해요',
      '미안한 마음이 가득해요',
      '아쉬운 마음이 가득해요',
      '설레는 마음이 가득해요',
    ],
    correctAnswer: 0,
    explanation: '「가득하다（いっぱいだ）」を使って、心が満たされていることを表現します。',
    detailedExplanation:
      '미안하다(申し訳ない)、아쉽다(名残惜しい)、설레다(ときめく)。',
    usage: 'gratitude',
    frequency: 'high',
    emotion: 'moved',
    context: 'award_speech',
  },

  {
    id: 405,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    questionJa: 'おかげです',
    question: '「皆さんのおかげです」の正しい表現は？（※間違いやすい文法に注意）',
    options: [
      '여러분 때문입니다',         // (오답: 〜のせいです ※ネガティブ)
      '여러분 덕분입니다',         // 정답
      '여러분 탓입니다',           // (오답: 〜のせいです ※非難)
      '여러분 잘못입니다'          // (오답: 〜の過ちです)
    ],
    correctAnswer: 1,
    explanation: '良い結果には「덕분（おかげ）」、悪い結果には「때문/탓（せい）」を使います。',
    detailedExplanation: '「여러분 때문입니다」と言うと「皆さんのせいです」と聞こえる場合があるので、必ず「덕분입니다」を使いましょう。',
    usage: 'gratitude',
    frequency: 'extremely_high',
    context: 'award_speech',
    formality: 'formal',
  },

  {
    id: 406,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    questionJa: '愛してます',
    question: 'コンサートのエンディングで叫ぶ「愛してます！」は？',
    options: [
      '좋아해요!',                 // (고백 느낌, 콘서트 엔딩으로는 조금 약함)
      '사랑해요!',                 // 정답
      '사랑했었어요!',              // (과거형: 愛していました ※別れの時)
      '사랑할까요?'                // (의문형: 愛しましょうか？)
    ],
    correctAnswer: 1,
    explanation: 'コンサートの最後は、最も直接的な愛情表現である「사랑해요!」が定番です。',
    detailedExplanation: '頭の上に手でハートを作りながら叫ぶのがお決まりのポーズです。',
    usage: 'gratitude',
    frequency: 'extremely_high',
    emotion: 'love',
    context: 'concert',
    formality: 'polite',
  },

  {
    id: 407,
    category: 'kpop_gratitude',
    difficulty: 'beginner',
    questionJa: '簡潔な感謝',
    question: 'SNSでファンに「（応援）ありがとう！」と親しみを込めて言う時は？',
    options: [
      '수고했어',                  // (오답: お疲れ - ※スタッフやメンバーに言う言葉)
      '고마워요',                  // 정답
      '미안해요',                  // (오답: ごめんね)
      '축하해요'                   // (오답: おめでとう)
    ],
    correctAnswer: 1,
    explanation: '「고마워요」は「감사합니다」よりも柔らかく、親近感のある表現です。',
    detailedExplanation: 'さらにカジュアルに「고마워!（タメ口）」を使うこともありますが、まずは「고마워요」を覚えましょう。',
    usage: 'gratitude',
    frequency: 'very_high',
    emotion: 'grateful',
    context: 'SNS',
    formality: 'casual'
  },

  // === INTERMEDIATE: シーンによる使い分け (12問) ===

  {
    id: 408,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '心から感謝',
    question: '授賞式のような公的な場で「心より感謝申し上げます」と言う時は？',
    options: [
      '마음으로 고맙습니다',        // (약간 어색한 표현)
      '진심으로 감사드립니다',      // 정답
      '진짜로 땡큐',               // (너무 가벼움)
      '정말로 고마워'              // (반말: 친구에게 하는 말)
    ],
    correctAnswer: 1,
    explanation: '格式高い場では「진심으로（心から/本心で）」＋「감사드립니다（感謝申し上げます）」を使います。',
    detailedExplanation: '「드립니다（差し上げる）」を使うことで、ファンへの敬意を最大限に表します。',
    usage: 'gratitude',
    frequency: 'very_high',
    formality: 'formal',
    context: 'award_speech',
  },

  {
    id: 409,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '恩返しの約束',
    question: '「この愛に必ず応えます（恩返しします）」という決まり文句は？',
    options: [
      '반드시 보상하겠습니다',      // (보상: 損害賠償のニュアンスがある)
      '꼭 보답하겠습니다',          // 정답
      '꼭 배상하겠습니다',          // (배상: 弁償します)
      '반드시 갚아주겠습니다'       // (복수: 復讐してやる、とも聞こえる)
    ],
    correctAnswer: 1,
    explanation: '「보답하다（報いる・恩返しする）」がアイドルの決まり文句です。',
    detailedExplanation: '「보상（補償）」や「배상（賠償）」はお金や損害に関わる言葉なので使いません。',
    usage: 'gratitude',
    frequency: 'high',
    context: 'concert',
    formality: 'formal',
    emotion: 'determined'
  },

  {
    id: 410,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '応援への感謝',
    question: '「応援してくださってありがとうございます」の自然な敬語表現は？',
    options: [
      '응원해 줘서 고마워',         // (반말: 友達同士)
      '응원해 주셔서 감사합니다',   // 정답
      '응원하고 감사합니다',        // (문법 오류: 応援して、感謝します)
      '응원해서 감사합니다'         // (약간 어색함: 応援したので感謝します)
    ],
    correctAnswer: 1,
    explanation: '「주셔서（〜してくださって）」を使うのがポイントです。',
    detailedExplanation: '「아/어 주다（〜してくれる）」の尊敬語「아/어 주시다」を活用します。',
    usage: 'gratitude',
    frequency: 'extremely_high',
    context: 'concert',
    formality: 'polite',
  },

  {
    id: 411,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '力をもらう',
    question: '「皆さんのおかげで力が湧きます（頑張れます）」は？',
    options: [
      '여러분 덕분에 힘들어요',      // (오답: 皆さんのせいで「しんどい」です)
      '여러분 덕분에 힘이 나요',     // 정답
      '여러분 덕분에 힘이 없어요',   // (오답: 力がありません)
      '여러분 덕분에 힘을 뺐어요'    // (오답: 力を抜きました)
    ],
    correctAnswer: 1,
    explanation: '「힘이 나다（力が出る・湧く）」を使います。',
    detailedExplanation: 'よく似た「힘들어요（辛いです）」と間違えないように注意しましょう！全く逆の意味になります。',
    usage: 'gratitude',
    frequency: 'very_high',
    emotion: 'grateful',
    context: 'V LIVE',
    formality: 'polite'
  },

  {
    id: 412,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    question: '「皆さんのおかげで頑張れました」は？',
    options: [
      '여러분 덕분에 힘낼 수 있었어요',
      '여러분 덕분에 웃을 수 있었어요',
      '여러분 덕분에 쉴 수 있었어요',
      '여러분 덕분에 올 수 있었어요',
    ],
    correctAnswer: 0,
    explanation: '「힘내다（頑張る/力を出す）」＋「ㄹ 수 있었다（〜できた）」の形です。',
    detailedExplanation: '困難な時期をファンの応援で乗り越えた、という感動的な文脈で使われます。',
    usage: 'gratitude',
    frequency: 'very_high',
    context: 'V LIVE',
    emotion: 'moved',
    formality: 'polite',
  },

  {
    id: 413,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: 'エネルギー源',
    question: 'ファンは「私のビタミン（活力の源）」だと言いたい時は？',
    options: [
      '여러분은 제 비타민이에요',
      '여러분은 제 자랑이에요',
      '여러분은 제 가족이에요',
      '여러분은 제 선물이에요',
    ],
    correctAnswer: 0,
    explanation: 'K-POPではファンを「비타민（ビタミン）」や「에너지（エネルギー）」に例えることがよくあります。',
    detailedExplanation: '「인간 비타민（人間ビタミン＝見ると元気になる人）」というあだ名もよく使われます。',
    usage: 'gratitude',
    frequency: 'high',
    emotion: 'love',
    context: 'fan_letter',
    formality: 'polite'
  },

  {
    id: 414,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '幸せの理由',
    question: '「皆さんのおかげで幸せです」の自然な表現は？',
    options: [
      '여러분 덕분에 행복해요',
      '여러분 덕분에 든든해요',
      '여러분 덕분에 즐거워요',
      '여러분 덕분에 유명해요',
    ],
    correctAnswer: 0,
    explanation: '「행복하다（幸せだ）」を使います。最もポジティブな感謝の言葉です。',
    detailedExplanation: '「너무 행복해서 눈물이 나요（幸せすぎて涙が出ます）」などの応用表現もあります。',
    usage: 'gratitude',
    frequency: 'very_high',
    emotion: 'happy',
    context: 'concert',
    formality: 'polite'
  },

  {
    id: 415,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '一緒にいてくれて',
    question: '「ずっと一緒にいてくれてありがとう」は？',
    options: [
      '잠깐 함께해 줘서 고마워요',    // (잠깐: 少しの間だけ)
      '쭉 함께해 줘서 고마워요',      // 정답
      '따로 함께해 줘서 고마워요',    // (따로: 別々に)
      '가끔 함께해 줘서 고마워요'     // (가끔: たまに)
    ],
    correctAnswer: 1,
    explanation: '継続的な状態を表す副詞「쭉（ずっと）」を使います。',
    detailedExplanation: '「곁에 있어 줘서 고마워요（そばにいてくれてありがとう）」も感動的な表現です。',
    usage: 'gratitude',
    frequency: 'very_high',
    emotion: 'moved',
    context: 'V LIVE',
    formality: 'polite',
  },

  {
    id: 416,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '支え',
    question: '「皆さんは私の支え（支柱）です」という比喩表現は？',
    options: [
      '여러분이 제 짐이에요',        // (짐: 荷物 ※お荷物、迷惑の意味になる)',
      '여러분이 제 버팀목이에요',     // 정답
      '여러분이 제 걸림돌이에요',     // (걸림돌: 邪魔者、障害物)',
      '여러분이 제 문제예요'         // (문제: 問題)
    ],
    correctAnswer: 1,
    explanation: '倒れないように支える木「버팀목（支え木）」という言葉を、精神的な支えとして使います。',
    detailedExplanation: '「짐（荷物）」と言ってしまうと、「負担だ/迷惑だ」という意味になるので要注意です！',
    usage: 'gratitude',
    frequency: 'high',
    emotion: 'moved',
    context: 'V LIVE',
    formality: 'polite',
  },

  {
    id: 417,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '来場への感謝',
    question: '会場に来てくれたファンに「来てくれてありがとう」と言う時は？',
    options: [
      '가줘서 고마워요',             // (가다: 行ってくれて ※ここから去ってくれて)',
      '와줘서 고마워요',             // 정답
      '나와줘서 고마워요',           // (나오다: 出てくれて ※番組出演などの時)',
      '돌아가줘서 고마워요'          // (돌아가다: 帰ってくれて)
    ],
    correctAnswer: 1,
    explanation: '「오다（来る）」を使って「와줘서（来てくれて）」と言います。',
    detailedExplanation: '「가줘서（行ってくれて）」は「帰ってくれて」という意味になり、失礼になるので注意しましょう。',
    usage: 'gratitude',
    frequency: 'extremely_high',
    context: 'concert',
    formality: 'polite',
  },

  {
    id: 418,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '聴いてくれて',
    question: '「私の歌を聴いてくれてありがとう」は？',
    options: [
      '제 노래를 들어 줘서 고마워요',
      '제 노래를 불러 줘서 고마워요',
      '제 노래를 기다려 줘서 고마워요',
      '제 노래를 알려 줘서 고마워요',
    ],
    correctAnswer: 0,
    explanation: '「듣다（聴く）」の活用形「들어 줘서」を使います。',
    detailedExplanation: 'ストリーミングで応援してくれるファンへの感謝表現です。',
    usage: 'gratitude',
    frequency: 'very_high',
    context: 'V LIVE',
    formality: 'polite',
  },

  {
    id: 419,
    category: 'kpop_gratitude',
    difficulty: 'intermediate',
    questionJa: '待ってくれて',
    question: '除隊や活動再開時、「待っていてくれてありがとう」と言う時は？',
    options: [
      '기대해 주셔서 감사합니다',     // (기대하다: 期待してくださって)',
      '기다려 주셔서 감사합니다',     // 정답
      '기도해 주셔서 감사합니다',     // (기도하다: 祈ってくださって)',
      '기억해 주셔서 감사합니다'      // (기억하다: 覚えていてくださって)'
    ],
    correctAnswer: 1,
    explanation: '「기다리다（待つ）」を使います。「기대（期待）」「기도（祈り）」など発音が似た単語に注意。',
    detailedExplanation: '兵役を終えたアイドルの第一声として最も感動的な言葉です。',
    usage: 'gratitude',
    frequency: 'very_high',
    context: 'V LIVE',
    emotion: 'moved',
    formality: 'polite',
  },

  // === ADVANCED: 深い感謝・特別な場面 (5問) ===

  {
    id: 420,
    category: 'kpop_gratitude',
    difficulty: 'advanced',
    questionJa: '言葉にできない感謝',
    question: '「言葉で表現できないほど感謝しています」という最上級の感謝は？',
    options: [
      '말로 다 할 수 없을 만큼 감사해요',  // 정답
      '말로만 감사해요',                 // (오답: 口先だけで感謝します)
      '말없이 감사해요',                 // (오답: 無言で感謝します)
      '말도 안 되게 감사해요'             // (관용구: とんでもなく感謝します ※これも通じるが1番がより詩的)
    ],
    correctAnswer: 0,
    explanation: '「말로 다 할 수 없다（言葉ですべて言えない）」という表現を使います。',
    detailedExplanation: '大賞受賞など、感極まった瞬間に使われる表現です。',
    usage: 'gratitude',
    frequency: 'high',
    emotion: 'moved',
    context: 'award_speech',
    formality: 'polite',
  },

  {
    id: 421,
    category: 'kpop_gratitude',
    difficulty: 'advanced',
    questionJa: '変わらない愛への感謝',
    question: '「変わらない愛をありがとうございます」は？',
    options: [
      '변덕스러운 사랑 감사해요',     // (변덕: 気まぐれな愛)
      '변함없는 사랑 감사해요',       // 정답
      '변해버린 사랑 감사해요',       // (변해버린: 変わってしまった愛)
      '별난 사랑 감사해요'           // (별난: 変な/変わった愛)
    ],
    correctAnswer: 1,
    explanation: '「변함없다（変わらない）」を使います。長寿グループがよく使う言葉です。',
    detailedExplanation: '「한결같은 사랑（一途な/変わらない愛）」という表現も高級な表現として覚えましょう。',
    usage: 'gratitude',
    frequency: 'high',
    emotion: 'moved',
    context: 'concert',
    formality: 'polite',
  },

  {
    id: 422,
    category: 'kpop_gratitude',
    difficulty: 'advanced',
    questionJa: '存在そのものへの感謝',
    question: '「皆さんがいてくれたから、私は生きてこられました」は？',
    options: [
      '여러분이 있어서 살 수 있었어요',
      '여러분이 있어서 웃을 수 있었어요',
      '여러분이 있어서 참을 수 있었어요',
      '여러분이 있어서 쉴 수 있었어요',
    ],
    correctAnswer: 0,
    explanation: '「살 수 있다（生きることができる）」の過去形で、ファンの存在が生きる力だったことを伝えます。',
    detailedExplanation: '非常に重みのある言葉で、つらい時期を告白する際などに使われます。',
    usage: 'gratitude',
    frequency: 'medium',
    emotion: 'moved',
    context: 'V LIVE',
    formality: 'polite',
  },

  {
    id: 423,
    category: 'kpop_gratitude',
    difficulty: 'advanced',
    questionJa: 'もっと良い姿で',
    question: '「もっと良い姿（成長した姿）で恩返しします」は？',
    options: [
      '더 좋은 모습으로 보답하겠습니다',
      '더 좋은 노래로 보답하겠습니다',
      '더 좋은 무대로 보답하겠습니다',
      '더 좋은 소식으로 보답하겠습니다',
    ],
    correctAnswer: 0,
    explanation: '韓国語の「모습（姿）」は、外見だけでなく、実力や人間性を含めた「あり方」を指します。',
    detailedExplanation: 'カムバックを約束する際の決まり文句です。「기대해 주세요（期待してください）」とセットで使います。',
    usage: 'gratitude',
    frequency: 'very_high',
    context: 'award_speech',
    emotion: 'determined',
    formality: 'formal',
  },

  {
    id: 424,
    category: 'kpop_gratitude',
    difficulty: 'advanced',
    questionJa: '生涯の約束',
    question: '「これからもずっと一緒にいましょう」という約束は？',
    options: [
      '앞으로도 쭉 함께해요',
      '앞으로도 쭉 연습해요',
      '지금까지 쭉 함께했어요',
      '앞으로는 자주 만나요',
    ],
    correctAnswer: 0,
    explanation: '未来を表す「앞으로도（これからも/今後も）」を使います。',
    detailedExplanation: '「꽃길만 걷자（花道だけ歩こう）」という表現も、未来へのポジティブな約束としてよく使われます。',
    usage: 'gratitude',
    frequency: 'very_high',
    context: 'concert',
    emotion: 'love',
    formality: 'polite',
  }
];