# HARUHAN · 퀴즈 데이터 구조

[프로젝트 소개](../../README.md) · [리뉴얼 계획](../../HARUHAN_ROADMAP.md)

## 개요
이 폴더에는 카테고리별로 분할된 퀴즈 데이터가 포함되어 있습니다.

## 폴더 구조

파일 하나가 카테고리 하나입니다. K-POP 관련 8개는 `kpop/` 안에 있고, `index.ts`가 모두 합칩니다. 화면에 보이는 테마 이름·아이콘·색은 [`data/themes.ts`](../themes.ts)에서 정합니다.

## 사용 방법

### 기본 사용
```typescript
import { pickQuestions, questionsInTheme, quizQuestions } from '../data/quizzes';

// 「旅行・お店」 테마에서 5문제를 골라 선택지까지 섞기
const travel = pickQuestions(questionsInTheme('travel_daily'), 5);

// 모든 테마에서 10문제
const any = pickQuestions(quizQuestions, 10);
```

### 문항 구분
ID는 다른 카테고리와 겹칠 수 있습니다. 문항을 기억하거나 찾을 때는 `questionKey(question)`(`카테고리:ID`)과 `questionByKey(key)`를 쓰세요.

### 카테고리별 개별 import
```typescript
import { travelQuestions } from '../data/quizzes/travel';
import { basicQuestions } from '../data/quizzes/basic';
```

## 변경 이력

### 2024-11-24: 구조 리팩토링
- **변경 내용**:
  - 단일 파일 (`quizData.ts`)을 카테고리별 8개 파일로 분할
  - 난이도(beginner/intermediate/advanced) 정보 추가
  - 통합 index 파일 생성

- **이유**:
  - 파일 크기 과다 (45,000+ 토큰)
  - 유지보수성 향상
  - 카테고리별 독립적인 관리 가능

- **마이그레이션**:
  - 기존 `import from '../data/quizData'` → `import from '../data/quizzes'`
  - 모든 함수와 export는 동일하게 유지

### 2.2.0: 전체 점검
- 440문제를 380문제로 정리했습니다. 답이 여러 개인 문제, 내용이 틀린 문제, 비슷한 여행 문제를 고치거나 뺐습니다.
- 질문과 해설을 모두 일본어로 바꿨습니다.
- 「慣用句・ことわざ」 테마(`idiom.ts`)를 새로 만들었습니다.

## 새 퀴즈 추가하기

1. 해당 카테고리 파일을 엽니다 (예: `travel.ts`)
2. 배열에 새 문제를 추가합니다:
```typescript
{
  id: 2100, // 겹치지 않는 번호. 새 문제는 2000번대를 씁니다
  category: 'travel',
  question: '日本語の質問',
  options: [
    '正解の選択肢',
    'オプション2',
    'オプション3',
    'オプション4',
  ],
  correctAnswer: 0, // 정답 인덱스 (0-3)
  explanation: '簡単な説明',
  detailedExplanation: '詳しい説明',
}
```

## 문제 품질 체크리스트
- [ ] 정답이 하나뿐인가? (다른 보기도 맞는 말이면 안 됨, 「모두 정답」은 쓰지 않음)
- [ ] 한국어를 모르면 맞힐 수 없는가? (물음표나 길이로 답이 드러나지 않음)
- [ ] 오답도 실제로 쓰는 한국어인가?
- [ ] 질문과 해설이 일본어인가?
- [ ] 문장을 바꿨다면 `node scripts/voice/list.js`를 실행하고 음성을 새로 만들었는가? (한글 코스의 소리는 `uv run scripts/voice/record.py`로 직접 녹음)
