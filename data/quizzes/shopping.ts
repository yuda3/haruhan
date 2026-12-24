import { Question } from '../../types';

// shopping - intermediate/advanced level
export const shoppingQuestions: Question[] = [
  // Intermediate level - 基本的なショッピング表現
  {
    id: 13,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '値段を聞くとき',
    question: '「これはいくらですか？」は韓国語で？',
    options: [
      '이거 얼마예요?',
      '이거 뭐예요?',
      '이거 어디예요?',
      '이거 언제예요?',
    ],
    correctAnswer: 0,
    explanation: '「얼마예요?」は「いくらですか?」という意味です。',
    detailedExplanation:
      '이거(これ・口語)、얼마(いくら)、예요(です)。「이것(これ・書き言葉)」より「이거」の方が自然な会話表現です。',
  },
  {
    id: 14,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: 'サイズを確認するとき',
    question: '「もっと大きいサイズはありますか？」は？',
    options: [
      '더 큰 사이즈 있어요?',
      '더 작은 사이즈 있어요?',
      '같은 사이즈 있어요?',
      '다른 색 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「더 큰」は「もっと大きい」、「사이즈」はサイズです。',
    detailedExplanation:
      '더(もっと)、큰(大きい)、작은(小さい)、같은(同じ)、다른(違う)、색(色)。「있어요?」は「ありますか?」の意味です。',
  },
  {
    id: 52,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '試着したいとき',
    question: '「試着してもいいですか？」は？',
    options: [
      '입어 봐도 돼요?',
      '사도 돼요?',
      '입을게요',
      '입었어요',
    ],
    correctAnswer: 0,
    explanation: '「입어 봐도 돼요?」は「着てみてもいいですか?」という意味です。',
    detailedExplanation:
      '입다(着る)、보다(みる・試す)、아/어 보다(〜してみる)、아도/어도 되다(〜してもよい)。',
  },
  {
    id: 53,
    category: 'shopping',
    difficulty: 'intermediate',
    question: '「少し安くしてください」は？',
    options: [
      '조금만 깎아 주세요',
      '조금만 더 주세요',
      '조금만 기다려 주세요',
      '조금 더 큰 걸로 주세요',
    ],
    correctAnswer: 0,
    explanation: '「깎다」は「値引きする」です。',
    detailedExplanation:
      '市場では使えますが、デパートやチェーン店ではふつう値切りません。',
  },
  {
    id: 54,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '色を尋ねる',
    question: '「他の色はありますか？」は？',
    options: [
      '다른 색 있어요?',
      '같은 색 있어요?',
      '무슨 색이에요?',
      '색이 좋아요',
    ],
    correctAnswer: 0,
    explanation: '「다른 색」は「他の色」、「있어요?」は「ありますか?」です。',
    detailedExplanation:
      '다른(他の・違う)、같은(同じ)、무슨(何の)、색(色)。색の名前：빨강(赤)、파랑(青)、노랑(黄色)、검정(黒)、하양(白)。',
  },
  {
    id: 55,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '支払い方法',
    question: '「カードで支払えますか？」は？',
    options: [
      '카드로 결제할 수 있어요?',
      '현금으로 바꿀 수 있어요?',
      '카드를 만들 수 있어요?',
      '영수증을 받을 수 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「카드로」は「カードで」、「결제하다」は「決済する」です。',
    detailedExplanation:
      '카드(カード)、현금(現金)、로/으로(で・手段)、결제하다(決済する)、내다(払う)、을/를 수 있다(〜できる)。',
  },
  {
    id: 56,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: 'レシートについて',
    question: '「レシートください」は？',
    options: [
      '영수증 주세요',
      '봉투 주세요',
      '메뉴판 주세요',
      '물 주세요',
    ],
    correctAnswer: 0,
    explanation: '「영수증」はレシート、「주세요」は「ください」です。',
    detailedExplanation:
      '영수증(レシート・領収書)、계산서(お会計・伝票)、주세요(ください)、필요하다(必要だ)。',
  },
  {
    id: 57,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '返品・交換',
    question: '「交換できますか？」は？',
    options: [
      '교환할 수 있어요?',
      '환불할 수 있어요?',
      '할인할 수 있어요?',
      '주문할 수 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「교환하다」は「交換する」です。',
    detailedExplanation:
      '「바꿀 수 있어요?」も同じ意味で使えます。환불하다(返金する)、할인하다(割引する)、주문하다(注文する)。',
  },
  {
    id: 58,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: 'ポイントカード',
    question: '「ポイントカードありますか？」は？',
    options: [
      '포인트 카드 있으세요?',
      '포인트 카드 만드시겠어요?',
      '카드로 계산하시겠어요?',
      '봉투 필요하세요?',
    ],
    correctAnswer: 0,
    explanation: '「있으세요?」は「お持ちですか?」という尊敬語です。',
    detailedExplanation:
      '포인트(ポイント)、카드(カード)、있으세요?(お持ちですか?・尊敬)、주세요(ください)、많다(多い)。',
  },
  // Intermediate level - 穴埋め問題
  {
    id: 200,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '試着室を探す（穴埋め）',
    question: '「試着室はどこですか？」「탈의실이 ( )예요?」',
    options: [
      '어디',
      '언제',
      '누구',
      '뭐',
    ],
    correctAnswer: 0,
    explanation: '場所を聞く時は「어디(どこ)」を使います。',
    detailedExplanation:
      '탈의실(試着室・脱衣室)。場所を尋ねる疑問詞は「어디」です。언제(いつ)、누구(誰)、뭐(何)は場所には使えません。',
  },
  {
    id: 201,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '割引を尋ねる（穴埋め）',
    question: '「割引されますか？」「( )돼요?」',
    options: [
      '할인',
      '할인해',
      '할인하다',
      '할인을',
    ],
    correctAnswer: 0,
    explanation: '「할인 돼요?」は「割引されますか?」という意味です。',
    detailedExplanation:
      '할인(割引)、되다(される・なる)。「할인 돼요?」は「할인이 돼요?」の略で、名詞+되다の形です。',
  },
  {
    id: 202,
    category: 'shopping',
    difficulty: 'intermediate',
    questionJa: '購入意思を伝える（穴埋め）',
    question: '「これを買います」「이거 ( )」',
    options: [
      '살게요',
      '샀어요',
      '사세요',
      '팔아요',
    ],
    correctAnswer: 0,
    explanation: '「살게요」は「買います」という意志を表します。',
    detailedExplanation:
      '사다(買う)、ㄹ/을게요(〜しますね)。샀어요(買いました)、사세요(買ってください)、팔아요(売ります)。',
  },
  // Advanced level - 文法問題
  {
    id: 300,
    category: 'shopping',
    difficulty: 'advanced',
    questionJa: '婉曲な依頼（文法）',
    question: '「もう少し安くしていただけますか？」は？',
    options: [
      '좀 더 싸게 해 주실 수 있으세요?',
      '좀 더 크게 해 주실 수 있으세요?',
      '좀 더 빨리 해 주실 수 있으세요?',
      '좀 더 싸게 사실 수 있으세요?',
    ],
    correctAnswer: 0,
    explanation: '「해 주실 수 있으세요?」は「していただけますか？」と、ていねいに頼む言い方です。',
    detailedExplanation:
      '싸게(安く)、크게(大きく)、빨리(早く)。「깎아 주세요（まけてください）」より、やわらかく聞こえます。',
  },
  {
    id: 301,
    category: 'shopping',
    difficulty: 'advanced',
    questionJa: '仮定表現（文法）',
    question: '「もし気に入らなければ、返品できますか？」正しい表現は？',
    options: [
      '마음에 안 들면 환불할 수 있어요?',
      '마음에 안 들어서 환불할 수 있어요?',
      '마음에 안 들고 환불할 수 있어요?',
      '마음에 안 드니까 환불할 수 있어요?',
    ],
    correctAnswer: 0,
    explanation: '仮定・条件を表す時は「으면/면」を使います。',
    detailedExplanation:
      '마음에 들다(気に入る)、환불하다(返金する)。으면/면(〜なら・仮定)、아서/어서(〜ので・理由)、고(〜て・並列)、니까(〜から・理由)。仮定の意味を表すのは「으면/면」のみです。',
  },
  {
    id: 304,
    category: 'shopping',
    difficulty: 'advanced',
    question: '「このシャツは私に似合うでしょうか？」は？',
    options: [
      '이 셔츠가 저한테 어울릴까요?',
      '이 셔츠가 저한테 비쌀까요?',
      '이 셔츠가 저한테 작을까요?',
      '이 셔츠를 저한테 팔까요?',
    ],
    correctAnswer: 0,
    explanation: '「-ㄹ/을까요?」は「〜でしょうか？」です。',
    detailedExplanation:
      '어울리다(似合う)、비싸다(高い)、작다(小さい)、팔다(売る)。「어울려요?（似合いますか？）」と聞くこともできます。',
  },
  {
    id: 2040,
    category: 'shopping',
    question: '店員に声をかけられて。「見ているだけです」は？',
    options: [
      '그냥 구경하는 거예요',
      '이걸로 할게요',
      '선물할 거예요',
      '다음에 또 올게요',
    ],
    correctAnswer: 0,
    explanation: '「그냥」は「ただ、なんとなく」、「구경하다」は「見て回る」です。',
    detailedExplanation:
      '이걸로 할게요(これにします)、선물할 거예요(プレゼントするんです)。',
  },
  {
    id: 2041,
    category: 'shopping',
    question: '「もっと小さいのに替えてください」は？',
    options: [
      '더 작은 걸로 바꿔 주세요',
      '더 큰 걸로 바꿔 주세요',
      '새 걸로 바꿔 주세요',
      '다른 색으로 바꿔 주세요',
    ],
    correctAnswer: 0,
    explanation: '「-(으)로 바꿔 주세요」は「〜に替えてください」です。',
    detailedExplanation:
      '작은 것(小さいもの)、큰 것(大きいもの)、새 것(新しいもの)。「것으로」は会話で「걸로」になります。',
  },
  {
    id: 2042,
    category: 'shopping',
    question: '「袋に入れてください」は？',
    options: [
      '봉투에 넣어 주세요',
      '봉투는 필요 없어요',
      '상자에 넣어 주세요',
      '봉투를 열어 주세요',
    ],
    correctAnswer: 0,
    explanation: '「봉투」は袋、「넣다」は「入れる」です。',
    detailedExplanation:
      '韓国のお店では、袋が有料のことが多いです。',
  },
  {
    id: 2043,
    category: 'shopping',
    question: '「プレゼント用に包んでください」は？',
    options: [
      '선물 포장해 주세요',
      '선물 골라 주세요',
      '선물 보내 주세요',
      '선물 보여 주세요',
    ],
    correctAnswer: 0,
    explanation: '「포장」は「包装」です。食堂で使うと「持ち帰り」の意味になります。',
    detailedExplanation:
      '고르다(選ぶ)、보내다(送る)、보여 주다(見せる)。',
  },
  {
    id: 2044,
    category: 'shopping',
    question: '「日本に送れますか？」は？',
    options: [
      '일본으로 보낼 수 있어요?',
      '일본에서 살 수 있어요?',
      '일본까지 갈 수 있어요?',
      '일본어로 쓸 수 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「보내다」は「送る」、「-(으)로」は「〜へ」です。',
    detailedExplanation:
      '사다(買う)、가다(行く)、쓰다(書く)。',
  },
  {
    id: 2045,
    category: 'shopping',
    question: '「免税になりますか？」は？',
    options: [
      '면세 돼요?',
      '교환 돼요?',
      '할인 돼요?',
      '배송 돼요?',
    ],
    correctAnswer: 0,
    explanation: '「면세」は「免税」。短く「면세 돼요?」と聞けば伝わります。',
    detailedExplanation:
      '교환(交換)、할인(割引)、배송(配送)。免税の手続きにはパスポートが必要です。',
  },
];
