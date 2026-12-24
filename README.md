# HARUHAN · ハルハン · 하루한

**毎日ちょっと、韓国語。**<br>
あいさつ、買い物、友だちとの約束。毎日の会話でよく使う韓国語を、1日9問のクイズで学べます。

HARUHAN은 일본어 사용자를 위한 한국어 학습 앱입니다. 인사하고, 물건을 사고, 약속을 잡는 일상 회화를 먼저 익힙니다. 팬레터와 콘서트 같은 팬 활동 표현은 「오늘의 문제」에 나중에 더합니다.

[12단계 리뉴얼 계획](HARUHAN_ROADMAP.md) · [로컬 개발](docs/LOCAL_DEVELOPMENT_KR.md) · [퀴즈 데이터](data/quizzes/README.md) · [배포 안내](docs/DEPLOYMENT_GUIDE_KR.md)

## 지금 학습할 수 있는 내용

| 주제 | 학습 장면 |
| --- | --- |
| 오늘의 문제 | 일상 회화를 듣기·문법 빈칸·문장 정렬로 하루 9문제씩 풀기 |
| 기본 표현 | 인사하고 감사를 전하거나, 문맥에 맞는 표현 고르기 |
| K-POP | 라이브 방송과 콘서트 멘트 이해하기, SNS 댓글과 팬레터 표현 익히기 |
| 여행과 일상 | 식당에서 주문하기, 물건 가격 묻기, 긴급 상황에서 도움 청하기 |

주제별 객관식 문제에서는 한국어 보기를 음성으로 듣고 일본어 해설을 확인할 수 있습니다. 오답 복습과 학습 통계를 제공하며 학습 기록은 현재 기기에 저장됩니다.

## 리뉴얼 진행 상황

**HARUHAN**은 앱 표시 이름이고 **haruhan**은 저장소와 npm 패키지 이름입니다. 마스코트 **하루(ハル)**는 ‘ㅎ’이 새겨진 노란 연필을 안고 있는 하얀 뱁새입니다.

| 단계 | 현재 상태 |
| --- | --- |
| 01–04 브랜드 | 이름과 아이콘 콘셉트를 선택했습니다. [로고와 하루 설정화](docs/brand/README.md) 1차 시안을 제작했습니다. 6색 앱 아이콘이 들어갔고 설정의 「きせかえ」에서 고릅니다(기본은 코랄). 스토어 배포 전에 고화질 원본으로 바꿔야 합니다. |
| 05–08 시작과 홈 | 처음 실행할 때 하루가 ‘ㅎ’을 쓰는 연출을 보여 줍니다. 이름 입력에서 함께 공부할 친구(하루 또는 십이지 12종, 기본은 하루)를 고르고, 홈에서 「오늘의 문제」(듣기·문법 빈칸·문장 정렬, 3문제씩)를 풉니다. 하루 한 주제씩 28일분(252문제)이 이어지고, 모두 끝내면 지금까지의 문제를 섞어 냅니다. 레벨은 끝낸 날 수만큼 오르며, 쉬어도 내려가지 않고 이어집니다. 틀린 문제는 다음 날과 일주일 뒤에 다시 풀 수 있습니다(하루 최대 5문제). 그날 문제를 다 풀면 틀린 표현을 다시 들을 수 있는 결과 화면이 나오고, 홈에 업데이트 예고(「つぎのHARUHAN」)가 보입니다. 실기기 확인이 남았고, 첫 실행 안내 세 장을 계획하고 있습니다. |
| 09–12 학습과 검증 | 「오늘의 문제」의 듣기·문법 빈칸·문장 정렬을 구현했고 실기기 확인이 남았습니다. 「練習」 화면에 틀린 문제와 주제별 퀴즈를 모으고, 제한 시간과 자동 넘김을 없앴습니다. |

단계별 완료 기준과 진행 체크리스트는 [로드맵](HARUHAN_ROADMAP.md)에서 관리합니다. 문항 ID는 카테고리끼리 겹치므로 항상 `카테고리 + ID`로 구분합니다(`questionKey`). 저장된 기록이 가리키는 값이니 기존 ID는 바꾸지 마세요.

## 개발 환경

Expo SDK 58, React Native 0.88, React 19.3, TypeScript를 사용합니다. Node.js 22.13 이상(22 계열) 또는 24.3 이상(24 계열)과 npm을 준비하세요.

```bash
git clone https://github.com/yuda3/haruhan.git
cd haruhan
npm ci
```

처음에는 Android Studio 또는 macOS의 Xcode 환경에서 해당 플랫폼의 개발 빌드를 설치합니다. 이후에는 개발 서버를 시작하면 됩니다.

| 명령 | 용도 |
| --- | --- |
| `npm run android` / `npm run ios` | Android 또는 iOS 네이티브 빌드 및 실행 |
| `npm start` | Expo 개발 서버 시작 |
| `npm start -- --clear` | Metro 캐시를 비우고 다시 시작 |
| `npm test -- --runInBand` | Jest 테스트 실행 |
| `npm run test:coverage` | 테스트 커버리지 확인 |
| `npx tsc --noEmit` | TypeScript 타입 검사 |

## 코드를 수정할 때

- **브랜드** · [app.json](app.json)의 표시 이름과 버전을 [공통 설정](constants/brand.ts)에서 읽습니다. 로그인과 로딩 화면은 같은 일본어 슬로건을 사용합니다.
- **화면과 기록** · [화면 전환](navigation/MainNavigator.tsx), [저장 서비스](services/storageService.ts), [비즈니스 로직](BUSINESS_LOGIC.md)을 참고하세요.
- **업데이트 예고** · 예고 항목은 [upcoming.ts](constants/upcoming.ts)에서 바꿉니다. 만들기로 정한 것만 넣고 날짜는 쓰지 않습니다.
- **학습 콘텐츠** · [문항 목록](data/quizzes/index.ts)과 [테마 설정](data/themes.ts)을 함께 확인하세요. [퀴즈 품질 가이드](docs/QUIZ_IMPROVEMENT_GUIDE.md)에 따라 정답과 해설을 검토합니다.

<details>
<summary>컴포넌트와 Context 사용 예시</summary>

### 디자인 시스템

모든 색상, 타이포그래피, 간격은 `constants/theme.ts`에서 관리됩니다.

```typescript
import { COLORS, TYPOGRAPHY, SPACING } from './constants/theme';
```

### 커스텀 컴포넌트 사용법

#### Button
```typescript
<Button
  title="퀴즈 시작"
  onPress={handlePress}
  variant="primary"  // primary | secondary | outline
  size="lg"          // sm | md | lg
  fullWidth
/>
```

#### Card
```typescript
<Card variant="elevated">
  {/* 콘텐츠 */}
</Card>
```

#### ProgressBar
```typescript
<ProgressBar
  progress={75}
  label="완료율"
  showPercentage
/>
```

#### LoadingIndicator
```typescript
<LoadingIndicator
  message="データを読み込み中..."
  size="large"
  fullScreen
/>
```

#### ErrorBoundary
```typescript
import { ErrorBoundary } from './components/ErrorBoundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

### 퀴즈 데이터 추가

새로운 퀴즈를 추가하려면 `data/quizzes/` 디렉토리의 해당 카테고리 파일을 수정하거나, 새로운 파일을 생성한 후 `data/quizzes/index.ts`에 등록하세요.

자세한 내용은 `data/quizzes/README.md`와 `docs/QUIZ_IMPROVEMENT_GUIDE.md`를 참고하세요.

### Context 사용

#### 인증 컨텍스트
```typescript
import { useAuth } from './contexts/AuthContext';

const { user, login, logout, updateCharacter } = useAuth();
```

#### 테마 컨텍스트
```typescript
import { useTheme } from './contexts/ThemeContext';

const { colors, mode, toggleTheme } = useTheme();
```


</details>

## 기기 테스트와 배포

[기기 테스트](docs/iOS_DEVICE_TESTING_GUIDE_KR.md) · [TestFlight](TESTFLIGHT_SETUP.md) · [스토어 배포](docs/DEPLOYMENT_GUIDE_KR.md) · [개인정보 처리방침 원문](privacy-policy.html)

기존 설치 사용자가 업데이트를 받을 수 있도록 iOS 번들 ID와 Android 패키지명을 유지합니다. Expo slug와 EAS 프로젝트 ID도 기존 프로젝트에 연결된 값을 사용합니다. 앱 표시 이름 변경은 새 네이티브 빌드부터 반영됩니다.

## 기여와 라이선스

오류를 발견하면 [GitHub Issues](https://github.com/yuda3/haruhan/issues)에 기기와 재현 순서를 남겨 주세요. 문항 오류는 주제와 질문 문구도 함께 알려 주세요.

MIT
