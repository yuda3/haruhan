import { Question } from '../../types';

// restaurant - intermediate level
export const restaurantQuestions: Question[] = [
{
    id: 15,
    category: 'restaurant',
    questionJa: 'メニューを頼むとき',
    question: '「メニューを見せてください」は？',
    options: [
      '메뉴판 좀 주세요',
      '물 좀 주세요',
      '계산서 주세요',
      '영수증 주세요',
    ],
    correctAnswer: 0,
    explanation: '「메뉴판」はメニュー、「좀」は少し(丁寧さを加える)です。',
    detailedExplanation:
      '메뉴판(メニュー表)、물(水)、계산서(お会計)、영수증(レシート)、좀(少し・依頼を柔らかくする)。',
  },
{
    id: 16,
    category: 'restaurant',
    questionJa: 'おすすめを聞くとき',
    question: '「おすすめは何ですか？」は韓国語で？',
    options: [
      '추천 메뉴가 뭐예요?',
      '주문은 어떻게 해요?',
      '인기 가수가 누구예요?',
      '몇 시까지 해요?',
    ],
    correctAnswer: 0,
    explanation: '「추천 메뉴」はおすすめメニューという意味です。',
    detailedExplanation:
      '추천(推薦・おすすめ)、메뉴(メニュー)、주문(注文)、계산(会計)、포장(包装・持ち帰り)。',
  },
{
    id: 59,
    category: 'restaurant',
    questionJa: '注文するとき',
    question: '「これ2つください」は？',
    options: [
      '이거 두 개 주세요',
      '이거 두 명 주세요',
      '이거 두 잔 주세요',
      '저거 두 개 주세요',
    ],
    correctAnswer: 0,
    explanation: '「두 개」は「2つ」、物を数える時の単位です。',
    detailedExplanation:
      '이거(これ)、저거(あれ)、개(個・一般的な数え方)、잔(杯・飲み物)、명(名・人)。固有数詞：하나、둘、셋...',
  },
{
    id: 60,
    category: 'restaurant',
    questionJa: '辛さを調整',
    question: '「辛くないのはありますか？」は？',
    options: [
      '안 매운 거 있어요?',
      '매운 거 있어요?',
      '맛있는 거 있어요?',
      '짠 거 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「안 매운 거」は「辛くないもの」という意味です。',
    detailedExplanation:
      '맵다(辛い)、안(〜ない)、맛있다(美味しい)、짜다(塩辛い)、달다(甘い)、시다(酸っぱい)、쓰다(苦い)。',
  },
{
    id: 61,
    category: 'restaurant',
    questionJa: '水を頼む',
    question: '「お水ください」は韓国語で？',
    options: [
      '물 좀 주세요',
      '불 좀 꺼 주세요',
      '밥 좀 주세요',
      '술 좀 주세요',
    ],
    correctAnswer: 0,
    explanation: '「물」は水です。「좀」を入れると、やわらかいお願いになります。',
    detailedExplanation:
      '물(水)、불(火・明かり)、밥(ご飯)、술(お酒)。韓国の食堂では、水はセルフサービスのことも多いです。',
  },
{
    id: 62,
    category: 'restaurant',
    question: '「もう1人前追加してください」は？',
    options: [
      '일 인분 더 주세요',
      '한 명 더 왔어요',
      '하나 빼 주세요',
      '반만 주세요',
    ],
    correctAnswer: 0,
    explanation: '「〜人前」は「인분」です。「일, 이, 삼…」で数えます。',
    detailedExplanation:
      '일 인분(1人前)、이 인분(2人前)、더(もっと)、빼다(抜く)、반(半分)。',
  },
{
    id: 63,
    category: 'restaurant',
    questionJa: '持ち帰り',
    question: '「持ち帰りできますか？」は？',
    options: [
      '포장 돼요?',
      '배달 돼요?',
      '예약 돼요?',
      '카드 돼요?',
    ],
    correctAnswer: 0,
    explanation: '食堂での「포장（包装）」は「持ち帰り」のことです。',
    detailedExplanation:
      '배달(配達)、예약(予約)、카드(カード)。「돼요?」は「できますか？」と短く聞く言い方です。',
  },
{
    id: 64,
    category: 'restaurant',
    questionJa: 'お会計',
    question: '「お会計お願いします」は？',
    options: [
      '계산해 주세요',
      '계속해 주세요',
      '추천해 주세요',
      '포장해 주세요',
    ],
    correctAnswer: 0,
    explanation: '「계산하다」は「会計する」です。',
    detailedExplanation:
      '店員を呼んで短く「계산이요」と言うこともあります。韓国では、レジで払う店がほとんどです。',
  },
{
    id: 65,
    category: 'restaurant',
    questionJa: '別々に支払う',
    question: '「別々に会計できますか？」は？',
    options: [
      '따로따로 계산할 수 있어요?',
      '같이 계산할 수 있어요?',
      '나중에 계산할 수 있어요?',
      '따로따로 앉을 수 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「따로따로」は「別々に」という意味です。',
    detailedExplanation:
      '따로따로(別々に)、같이(一緒に)、한 번에(一度に)、계산하다(会計する)、을/를 수 있다(〜できる)。',
  },
{
    id: 66,
    category: 'restaurant',
    questionJa: 'アレルギー確認',
    question: '「これに何が入っていますか？」は？',
    options: [
      '이거에 뭐가 들어 있어요?',
      '이거 뭐예요?',
      '이거 맛있어요?',
      '이거 얼마예요?',
    ],
    correctAnswer: 0,
    explanation: '「뭐가 들어 있어요?」は「何が入っていますか?」です。',
    detailedExplanation:
      '들어가다(入る)、있다(ある)、뭐(何)、이거(これ)。アレルギーがある場合は「〜 알레르기가 있어요」と伝えましょう。',
  },
{
    id: 67,
    category: 'restaurant',
    questionJa: '予約について',
    question: '「予約は必要ですか？」は？',
    options: [
      '예약이 필요해요?',
      '예약을 바꿀 수 있어요?',
      '예약을 취소할 수 있어요?',
      '예약이 다 찼어요?',
    ],
    correctAnswer: 0,
    explanation: '「필요하다」は「必要だ」という意味です。',
    detailedExplanation:
      '예약(予約)、필요하다(必要だ)、하다(する)、했어요(しました・過去)、할게요(します・意志)、고 싶다(〜したい)。',
  },
  {
    id: 2030,
    category: 'restaurant',
    question: '食堂で「몇 분이세요?」と聞かれました。合う返事は？',
    options: [
      '두 명이에요',
      '십 분이에요',
      '두 시예요',
      '두 개예요',
    ],
    correctAnswer: 0,
    explanation: '「몇 분이세요?」は「何名様ですか？」です。この「분」は、人をていねいに数える言葉です。',
    detailedExplanation:
      '時間の「분（分）」と同じ形なので注意しましょう。',
  },
  {
    id: 2031,
    category: 'restaurant',
    question: 'カフェで店員が言う「店内で召し上がりますか？」は？',
    options: [
      '드시고 가세요?',
      '가지고 가세요?',
      '뭐 드시겠어요?',
      '더 드릴까요?',
    ],
    correctAnswer: 0,
    explanation: '直訳は「召し上がって行かれますか？」です。',
    detailedExplanation:
      '「먹고 갈게요（食べて行きます）」「가져갈게요（持って行きます）」と答えます。',
  },
  {
    id: 2032,
    category: 'restaurant',
    question: 'カフェで「持ち帰りにします」と言うときは？',
    options: [
      '가져갈게요',
      '먹고 갈게요',
      '다시 올게요',
      '나중에 시킬게요',
    ],
    correctAnswer: 0,
    explanation: '「가져가다」は「持って行く」です。',
    detailedExplanation:
      '「테이크아웃이요」とも言います。먹고 갈게요(店内で食べます)、시키다(注文する)。',
  },
  {
    id: 2033,
    category: 'restaurant',
    question: '「氷は少なめにしてください」は？',
    options: [
      '얼음은 조금만 넣어 주세요',
      '얼음은 많이 넣어 주세요',
      '얼음은 빼 주세요',
      '설탕은 조금만 넣어 주세요',
    ],
    correctAnswer: 0,
    explanation: '「조금만 넣어 주세요」は「少しだけ入れてください」です。',
    detailedExplanation:
      '얼음(氷)、설탕(砂糖)、빼다(抜く)、넣다(入れる)。',
  },
  {
    id: 2034,
    category: 'restaurant',
    question: '「辛さを控えめにしてください」は？',
    options: [
      '덜 맵게 해 주세요',
      '더 맵게 해 주세요',
      '덜 달게 해 주세요',
      '덜 짜게 해 주세요',
    ],
    correctAnswer: 0,
    explanation: '「덜」は「より少なく」、「맵게」は「辛く」です。',
    detailedExplanation:
      '달다(甘い)、짜다(しょっぱい)、더(もっと)。',
  },
  {
    id: 2035,
    category: 'restaurant',
    question: '「注文したものがまだ来ていません」は？',
    options: [
      '주문한 음식이 아직 안 나왔어요',
      '주문한 음식이 잘못 나왔어요',
      '주문한 음식이 식었어요',
      '아직 주문 안 했어요',
    ],
    correctAnswer: 0,
    explanation: '料理が出てくることは「나오다（出る）」で言います。',
    detailedExplanation:
      '아직(まだ)、잘못 나오다(まちがって出てくる)、식다(冷める)。',
  },
  {
    id: 2036,
    category: 'restaurant',
    question: '「ピーナッツアレルギーがあります」は？',
    options: [
      '땅콩 알레르기가 있어요',
      '꽃가루 알레르기가 있어요',
      '땅콩이 들어 있어요',
      '땅콩을 좋아해요',
    ],
    correctAnswer: 0,
    explanation: '「땅콩」はピーナッツ、「알레르기」はアレルギーです。',
    detailedExplanation:
      '새우(エビ)、계란(卵)、우유(牛乳)、밀가루(小麦粉)。',
  },
];
