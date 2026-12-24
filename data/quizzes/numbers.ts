import { Question } from '../../types';

// numbers - beginner level
export const numbersQuestions: Question[] = [
{
    id: 19,
    category: 'numbers',
    questionJa: '韓国語の数字',
    question: '「1, 2, 3」の固有数詞は？',
    options: [
      '하나, 둘, 셋',
      '일, 이, 삼',
      '한, 두, 세',
      '일, 둘, 삼',
    ],
    correctAnswer: 0,
    explanation: '固有数詞は「하나, 둘, 셋」です。',
    detailedExplanation:
      '韓国語には2つの数詞システムがあります：固有数詞(하나, 둘, 셋...)と漢数詞(일, 이, 삼...)。物を数える時は固有数詞を使います。',
  },
{
    id: 20,
    category: 'numbers',
    questionJa: '時間を言うとき',
    question: '「3時」は韓国語で？',
    options: [
      '세 시',
      '삼 시',
      '셋 시',
      '석 시',
    ],
    correctAnswer: 0,
    explanation: '時間の「時」には固有数詞を使い、「세 시」となります。',
    detailedExplanation:
      '時間表現：時(시)には固有数詞、分(분)には漢数詞を使います。例：3時30分 = 세 시 삼십 분。',
  },
{
    id: 76,
    category: 'numbers',
    questionJa: '漢数詞の基本',
    question: '「10, 20, 30」の漢数詞は？',
    options: [
      '십, 이십, 삼십',
      '열, 스물, 서른',
      '일, 이, 삼',
      '하나, 둘, 셋',
    ],
    correctAnswer: 0,
    explanation: '漢数詞は「십(10)、이십(20)、삼십(30)」です。',
    detailedExplanation:
      '漢数詞：일(1)、이(2)、삼(3)、사(4)、오(5)、육(6)、칠(7)、팔(8)、구(9)、십(10)。お金や電話番号に使います。',
  },
{
    id: 77,
    category: 'numbers',
    questionJa: '固有数詞の応用',
    question: '「4個、5個、6個」は韓国語で？',
    options: [
      '네 개, 다섯 개, 여섯 개',
      '사 개, 오 개, 육 개',
      '넷 개, 다섯 개, 여섯 개',
      '네 명, 다섯 명, 여섯 명',
    ],
    correctAnswer: 0,
    explanation: '固有数詞 + 개(個)で物を数えます。「네 개」が正しい形です。',
    detailedExplanation:
      '固有数詞：하나(1)、둘(2)、셋(3)、넷(4)、다섯(5)、여섯(6)。単位と一緒に使う時：한、두、세、네に変化します。',
  },
{
    id: 78,
    category: 'numbers',
    questionJa: '年齢を言う',
    question: '「20歳です」は韓国語で？',
    options: [
      '스무 살이에요',
      '스물 살이에요',
      '이십 살이에요',
      '스무 명이에요',
    ],
    correctAnswer: 0,
    explanation: '「20」は「스물」ですが、後ろに「살（歳）」が来ると「스무 살」になります。',
    detailedExplanation:
      '한 살(1歳)、두 살(2歳)、스무 살(20歳)、스물한 살(21歳)、서른 살(30歳)。',
  },
{
    id: 79,
    category: 'numbers',
    questionJa: 'お金の言い方',
    question: '「5000ウォン」は韓国語で？',
    options: [
      '오천 원',
      '다섯천 원',
      '오천천 원',
      '다섯 원',
    ],
    correctAnswer: 0,
    explanation: 'お金には漢数詞を使います。「오천(5000) 원(ウォン)」です。',
    detailedExplanation:
      '漢数詞でお金を数える：백(100)、천(1000)、만(10000)。例：삼천 원(3000ウォン)、만 원(10000ウォン)。',
  },
{
    id: 80,
    category: 'numbers',
    questionJa: '日付の言い方',
    question: '「3月15日」は韓国語で？',
    options: [
      '삼월 십오일',
      '세월 열다섯일',
      '삼월 열다섯일',
      '세월 십오일',
    ],
    correctAnswer: 0,
    explanation: '月と日には漢数詞を使います。「삼월(3月) 십오일(15日)」です。',
    detailedExplanation:
      '日付は漢数詞：일월(1月)、이월(2月)、삼월(3月)...십이월(12月)。일(日)も漢数詞：일일(1日)、이일(2日)...삼십일일(31日)。',
  },
{
    id: 81,
    category: 'numbers',
    questionJa: '人数を数える',
    question: '「3人です」は韓国語で？',
    options: [
      '세 명이에요',
      '삼 명이에요',
      '셋 명이에요',
      '석 명이에요',
    ],
    correctAnswer: 0,
    explanation: '人数には固有数詞を使い、「세 명」となります。',
    detailedExplanation:
      '人数：한 명(1人)、두 명(2人)、세 명(3人)、네 명(4人)...명(名)は人を数える単位です。',
  },
{
    id: 82,
    category: 'numbers',
    questionJa: '電話番号',
    question: '電話番号「010-1234-5678」はどう読む？',
    options: [
      '공일공 일이삼사 오육칠팔',
      '공하나공 일이삼사 오육칠팔',
      '공일공 하나둘셋넷 오육칠팔',
      '공일공 일이삼사 다섯여섯일곱여덟',
    ],
    correctAnswer: 0,
    explanation: '電話番号は「일, 이, 삼…」で一つずつ読みます。「0」は「공」です。',
    detailedExplanation:
      '119は「일일구」、112は「일일이」と読みます。',
  },
{
    id: 83,
    category: 'numbers',
    questionJa: '何時何分',
    question: '「7時30分」は韓国語で？',
    options: [
      '일곱 시 삼십 분',
      '칠 시 삼십 분',
      '일곱 시 서른 분',
      '칠 시 서른 분',
    ],
    correctAnswer: 0,
    explanation: '時(시)は固有数詞、分(분)は漢数詞を使います。',
    detailedExplanation:
      '時間：한 시(1時)、두 시(2時)...열두 시(12時)。分：일 분(1分)、이 분(2分)...육십 분(60分)。半：삼십 분 = 반。',
  },
{
    id: 84,
    category: 'numbers',
    questionJa: '階数を言う',
    question: '「2階」は韓国語で？',
    options: [
      '이 층',
      '두 층',
      '둘 층',
      '이 번',
    ],
    correctAnswer: 0,
    explanation: '「〜階」は「일, 이, 삼…」に「층」をつけます。',
    detailedExplanation:
      '일 층(1階)、이 층(2階)、삼 층(3階)、지하 일 층(地下1階)。',
  },
{
    id: 85,
    category: 'numbers',
    questionJa: '回数を数える',
    question: '「2回、3回」は韓国語で？',
    options: [
      '두 번, 세 번',
      '이 번, 삼 번',
      '둘 번, 셋 번',
      '두 명, 세 명',
    ],
    correctAnswer: 0,
    explanation: '回数には固有数詞を使い、単位は「번(回)」です。',
    detailedExplanation:
      '한 번(1回)、두 번(2回)、세 번(3回)。「일 번, 이 번」と言うと「1番、2番」の意味になります。',
  }
];
