import { Question } from '../../types';

// emergency - advanced level
export const emergencyQuestions: Question[] = [
{
    id: 17,
    category: 'emergency',
    questionJa: '助けを求めるとき',
    question: '「助けてください」は韓国語で？',
    options: [
      '도와주세요',
      '괜찮아요',
      '알겠어요',
      '감사합니다',
    ],
    correctAnswer: 0,
    explanation: '「도와주세요」は「助けてください」という意味です。',
    detailedExplanation:
      '도와주세요(助けてください)、살려주세요(助けて・緊急)。より緊急の場合は「살려주세요!」を使います。',
  },
{
    id: 18,
    category: 'emergency',
    questionJa: '病院に行きたいとき',
    question: '「病院に行きたいです」は？',
    options: [
      '병원에 가고 싶어요',
      '약국에 가고 싶어요',
      '집에 가고 싶어요',
      '공항에 가고 싶어요',
    ],
    correctAnswer: 0,
    explanation: '「병원」は病院、「가고 싶어요」は「行きたいです」です。',
    detailedExplanation:
      '병원(病院)、약국(薬局)、집(家)、공항(空港)、가고 싶어요(行きたいです)。',
  },
{
    id: 68,
    category: 'emergency',
    questionJa: '警察を呼ぶ',
    question: '「警察を呼んでください」は？',
    options: [
      '경찰을 불러 주세요',
      '택시를 불러 주세요',
      '의사를 불러 주세요',
      '가족을 불러 주세요',
    ],
    correctAnswer: 0,
    explanation: '「불러 주세요」は「呼んでください」という意味です。',
    detailedExplanation:
      '경찰(警察)、부르다(呼ぶ)、주세요(ください)、경찰서(警察署)、112(韓国の警察番号)、전화하다(電話する)。',
  },
{
    id: 69,
    category: 'emergency',
    questionJa: '救急車',
    question: '「救急車を呼んでください」は？',
    options: [
      '구급차를 불러 주세요',
      '구급약을 주세요',
      '소방차가 왔어요',
      '응급실이 어디예요?',
    ],
    correctAnswer: 0,
    explanation: '「구급차」は救急車、「부르다」は「呼ぶ」です。',
    detailedExplanation:
      '韓国の救急は119です。「119에 전화해 주세요（119に電話してください）」と頼むこともできます。',
  },
{
    id: 70,
    category: 'emergency',
    questionJa: '痛みを伝える',
    question: '「ここが痛いです」は韓国語で？',
    options: [
      '여기가 아파요',
      '여기가 좋아요',
      '여기가 추워요',
      '여기가 어디예요?',
    ],
    correctAnswer: 0,
    explanation: '「여기가 아파요」は「ここが痛いです」です。',
    detailedExplanation:
      '여기(ここ)、아프다(痛い)、아파요(痛いです)、배가 아파요(お腹が痛い)、머리가 아파요(頭が痛い)。',
  },
{
    id: 71,
    category: 'emergency',
    questionJa: '紛失物',
    question: '「財布を失くしました」は？',
    options: [
      '지갑을 잃어버렸어요',
      '지갑을 찾았어요',
      '지갑을 샀어요',
      '지갑을 열었어요',
    ],
    correctAnswer: 0,
    explanation: '「잃어버리다」は「失くす」という動詞です。',
    detailedExplanation:
      '지갑(財布)、잃어버리다(なくす)、찾다(探す・見つける)。「잊어버리다（忘れてしまう）」と形が似ているので注意しましょう。',
  },
{
    id: 72,
    category: 'emergency',
    questionJa: '薬が必要',
    question: '「薬をください」は韓国語で？',
    options: [
      '약을 주세요',
      '약국 어디예요?',
      '약을 먹었어요',
      '약이 있어요',
    ],
    correctAnswer: 0,
    explanation: '「약을 주세요」は「薬をください」です。',
    detailedExplanation:
      '약(薬)、주세요(ください)、약국(薬局)、먹다(飲む・食べる)、있다(ある)。薬は「먹다(食べる)」を使います。',
  },
{
    id: 73,
    category: 'emergency',
    questionJa: '道に迷った',
    question: '「道に迷いました」は？',
    options: [
      '길을 잃었어요',
      '길이 막혔어요',
      '길을 건넜어요',
      '길이 좁아요',
    ],
    correctAnswer: 0,
    explanation: '「길（道）」＋「잃다（失う）」で「道に迷う」です。',
    detailedExplanation:
      '길이 막히다(道が混む)、건너다(渡る)、좁다(狭い)。',
  },
{
    id: 74,
    category: 'emergency',
    question: '「財布を盗まれました」は？',
    options: [
      '지갑을 도둑맞았어요',
      '지갑을 선물받았어요',
      '지갑을 두고 왔어요',
      '지갑을 잃어버렸어요',
    ],
    correctAnswer: 0,
    explanation: '「도둑맞다」は「盗まれる」です。',
    detailedExplanation:
      '도둑(泥棒)、두고 오다(置いてくる)、잃어버리다(なくす)。',
  },
{
    id: 75,
    category: 'emergency',
    questionJa: '大使館に連絡',
    question: '「大使館の電話番号を教えてください」は？',
    options: [
      '대사관 전화번호 좀 가르쳐 주세요',
      '대사관 어디예요?',
      '전화해 주세요',
      '전화번호가 뭐예요?',
    ],
    correctAnswer: 0,
    explanation: '「가르쳐 주세요」は「教えてください」という意味です。',
    detailedExplanation:
      '대사관(大使館)、전화번호(電話番号)、가르치다(教える)、주세요(ください)、좀(少し・丁寧さを加える)。',
  },
  {
    id: 2050,
    category: 'emergency',
    question: '薬局で「風邪薬をください」と言うときは？',
    options: [
      '감기약 주세요',
      '두통약 주세요',
      '소화제 주세요',
      '멀미약 주세요',
    ],
    correctAnswer: 0,
    explanation: '「감기（風邪）」＋「약（薬）」です。',
    detailedExplanation:
      '두통약(頭痛薬)、소화제(胃腸薬)、멀미약(酔い止め)、반창고(ばんそうこう)。',
  },
  {
    id: 2051,
    category: 'emergency',
    question: '「熱があります」は？',
    options: [
      '열이 나요',
      '기침이 나요',
      '콧물이 나요',
      '땀이 나요',
    ],
    correctAnswer: 0,
    explanation: '「열（熱）」＋「나다（出る）」です。',
    detailedExplanation:
      '기침(せき)、콧물(鼻水)、땀(汗)。どれも「나다」と使います。',
  },
  {
    id: 2052,
    category: 'emergency',
    question: '「1日3回、食後に飲んでください」は？',
    options: [
      '하루에 세 번 식후에 드세요',
      '하루에 세 번 식전에 드세요',
      '하루에 한 번 식후에 드세요',
      '사흘에 한 번 식후에 드세요',
    ],
    correctAnswer: 0,
    explanation: '「하루에 세 번」は「1日に3回」、「식후」は「食後」です。',
    detailedExplanation:
      '식전(食前)、사흘(三日)。薬は「먹다（食べる）」、ていねいに言うと「드시다」です。',
  },
  {
    id: 2053,
    category: 'emergency',
    question: '「日本語ができる人はいますか？」は？',
    options: [
      '일본어 할 수 있는 사람 있어요?',
      '한국어 할 수 있는 사람 있어요?',
      '일본에 가 본 사람 있어요?',
      '일본어 배우고 싶은 사람 있어요?',
    ],
    correctAnswer: 0,
    explanation: '「일본어」は日本語、「할 수 있는 사람」は「できる人」です。',
    detailedExplanation:
      '困ったときは「천천히 말해 주세요（ゆっくり話してください）」も役に立ちます。',
  },
  {
    id: 2054,
    category: 'emergency',
    question: '「スマホを地下鉄に置き忘れました」は？',
    options: [
      '휴대폰을 지하철에 두고 내렸어요',
      '휴대폰을 지하철에서 주웠어요',
      '휴대폰이 지하철에서 꺼졌어요',
      '휴대폰으로 지하철을 찾았어요',
    ],
    correctAnswer: 0,
    explanation: '「두고 내리다」は「置いたまま降りる」。乗り物での忘れ物に使います。',
    detailedExplanation:
      '줍다(拾う)、꺼지다(電源が切れる)、찾다(探す)。忘れ物センターは「유실물 센터」です。',
  },
];
