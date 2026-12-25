# HARUHAN · 앱스토어 배포 완벽 가이드 (한글)

[프로젝트 소개](../README.md) · [리뉴얼 계획](../HARUHAN_ROADMAP.md)

## 개요

기존 스토어 항목에서 표시 이름을 HARUHAN으로 수정합니다. 신규 앱 등록 절차는 기존 항목이 없을 때만 사용합니다. [app.json](../app.json)의 Expo slug와 EAS projectId, iOS 번들 ID, Android 패키지명은 유지합니다.

이 프로젝트는 **Expo**를 사용하여 개발되었으며, **하나의 코드베이스**로 Android와 iOS 앱을 동시에 개발하고 배포할 수 있습니다.

## 사전 준비사항

### 1. 필수 계정
- **Google Play Console** 계정 (Android 배포용)
  - 일회성 등록비: $25
  - https://play.google.com/console

- **Apple Developer Program** 계정 (iOS 배포용)
  - 연간 비용: $99
  - https://developer.apple.com/programs/

### 2. 필수 도구 설치
```bash
# EAS CLI 설치 (Expo Application Services)
npm install -g eas-cli

# EAS 로그인
eas login
```

---

### 💻 로컬 개발 및 테스트 (에뮬레이터)
앱스토어에 배포하기 전, 안드로이드 스튜디오의 에뮬레이터나 실제 기기에서 앱을 테스트하고 실시간으로 코드를 수정하며 확인할 수 있습니다. 이를 위해 **개발 빌드(Development Build)**를 사용합니다.

#### 1단계: `expo-dev-client` 설치
개발 빌드를 만들기 위해 `expo-dev-client` 패키지가 필요합니다. 아래 명령어로 먼저 설치해주세요.

```bash
npm install expo-dev-client
```

#### 2단계: Development 빌드 생성
에뮬레이터나 테스트 기기에 설치할 개발용 `apk` 파일을 생성합니다.

```bash
eas build --profile development --platform android
```

#### 3단계: 에뮬레이터에 앱 설치
1.  빌드가 완료되면, 빌드 결과 페이지에서 `.apk` 파일을 다운로드합니다.
2.  안드로이드 스튜디오에서 에뮬레이터를 실행합니다.
3.  다운로드한 `.apk` 파일을 실행 중인 에뮬레이터 화면으로 드래그 앤 드롭하여 설치합니다.

#### 4단계: 개발 서버 실행 및 앱 테스트
1.  터미널에서 아래 명령어로 개발 서버를 시작합니다.
    ```bash
    npm start
    ```
2.  에뮬레이터에서 설치된 **HARUHAN** 앱을 실행합니다.
3.  앱이 개발 서버에 자동으로 연결되며, 이제 코드를 수정하면 에뮬레이터 화면에 즉시 반영됩니다.

---

## 📱 Android 배포 (Google Play Store)

### 1단계: Android 빌드 생성

#### Development 빌드 (개발 및 테스트용)
```bash
# 위 '''로컬 개발 및 테스트''' 섹션 참고
eas build --profile development --platform android
```

#### Preview 빌드 (테스트용 APK)
```bash
npm run build:android:preview
# 또는
eas build --platform android --profile preview
```

#### Production 빌드 (앱스토어용 AAB)
```bash
npm run build:android:production
# 또는
eas build --platform android --profile production
```

### 2단계: 개발자 계정 만들기

1. HARUHAN 전용 Google 계정을 만들고 2단계 인증을 켠다. 개발자 메일은 스토어에 공개된다.
2. [Play Console](https://play.google.com/console/signup)에서 **개인** 계정으로 등록한다(25달러, 한 번만). 계정 종류는 나중에 바꿀 수 없다.
3. 이름과 주소는 신분증과 똑같이 적는다. 서류와 다르면 확인이 되지 않는다.
4. Play Console 앱으로 안드로이드폰 확인을 마친다. Android 10 이상인 실물 휴대전화가 필요하다.

### 3단계: 앱 등록하기

1. **앱 만들기**에서 [스토어 설명문](STORE_LISTING.md)의 이름을 넣고, 기본 언어는 **일본어**, 앱, 무료를 고른다.
2. 같은 문서의 「Play Console의 질문에 답하기」를 보고 **앱 콘텐츠**를 채운다.
3. 같은 문서의 설명문, 스크린샷, 아이콘, 그래픽 이미지를 넣는다.

### 4단계: 비공개 테스트

2023년 11월 13일 이후에 만든 개인 계정은 비공개 테스트를 거쳐야 공개할 수 있다. 테스터 12명 이상이 14일 동안 이어서 참여해야 하고, 도중에 나간 사람은 처음부터 다시 센다. 앱을 거의 쓰지 않아도 거절될 수 있다.

1. **비공개 테스트**에서 테스터의 Google 계정 메일을 등록하고, 테스터가 있는 나라를 모두 고른다.
2. EAS에서 만든 `.aab` 파일을 직접 올린다. 처음 한 번은 `npm run submit:android`로 올릴 수 없다.
3. 심사가 끝나면 참여 링크를 보낸다. 테스터는 링크에서 참여를 누른 다음 설치한다.
4. 14일 동안 받은 의견과 고친 내용을 적어 둔다. 공개를 신청할 때 묻는다.

### 5단계: 공개 신청

1. 대시보드에서 **프로덕션 액세스**를 신청한다. 심사는 보통 7일 안에 끝난다.
2. 통과하면 **프로덕션**에서 릴리스를 만들어 공개한다.

---

## 🍎 iOS 배포 (Apple App Store)

### 1단계: iOS 빌드 생성

#### Preview 빌드 (등록된 기기 내부 배포용)
```bash
npm run build:ios:preview
# 또는
eas build --platform ios --profile preview
```

#### Production 빌드 (TestFlight 및 App Store용)
```bash
npm run build:ios:production
# 또는
eas build --platform ios --profile production
```

### 2단계: App Store Connect 설정

1. **App Store Connect**에 로그인 (https://appstoreconnect.apple.com/)
2. **나의 앱** > **+** > **신규 앱**
3. 앱 정보 입력:
   - **플랫폼**: iOS
   - **이름**: HARUHAN
   - **기본 언어**: 한국어
   - **번들 ID**: com.letslearnkorean.app (이미 설정됨)
   - **SKU**: 기존 앱의 SKU 유지. 신규 등록 예시 HARUHAN001

### 3단계: TestFlight 테스트 (선택사항)

먼저 `npm run submit:ios`로 production 빌드를 App Store Connect에 제출합니다.

1. **TestFlight** 탭으로 이동
2. 빌드가 처리될 때까지 대기 (10-30분)
3. **내부 테스팅** 또는 **외부 테스팅** 그룹 생성
4. 테스터 초대 (이메일)
5. 테스터들이 TestFlight 앱으로 설치 및 테스트

### 4단계: App Store 제출

1. **App Store** 탭으로 이동
2. **+버전 또는 플랫폼** > **iOS**
3. 버전 정보 입력:
   - **버전**: `app.json`의 version과 같게
   - **스크린샷**: 각 기기 크기별로 필요
   - **설명 · 키워드**: [스토어 설명문 초안](STORE_LISTING.md)에서 복사
   - **지원 URL**: 지원 웹사이트
   - **개인정보 처리방침 URL**: 필수

4. **빌드 선택** > TestFlight에서 승인된 빌드 선택
5. **가격 및 판매 가능 여부** 설정
6. **심사를 위해 제출**

### 5단계: EAS Submit으로 자동 제출 (선택사항)

```bash
# eas.json의 submit 섹션 업데이트 필요
eas submit --platform ios
```

`eas.json`에서 다음 정보를 업데이트하세요:
```json
"submit": {
  "production": {
    "ios": {
      "appleId": "your-apple-id@example.com",
      "ascAppId": "App Store Connect에서 찾을 수 있는 앱 ID",
      "appleTeamId": "Apple Developer Team ID"
    }
  }
}
```

---

## 🚀 양쪽 동시 빌드

### Android와 iOS를 동시에 빌드
```bash
eas build --platform all --profile production
```

---

## 📋 배포 체크리스트

### Android
- [ ] Play Console 개인 계정과 안드로이드폰 확인
- [ ] 실제 휴대전화에서 소리, 알림, 아이콘 바꾸기, 뒤로 가기 확인
- [ ] 앱 등록, 앱 콘텐츠, 설명문과 이미지
- [ ] `.aab` 파일을 비공개 테스트에 올리기
- [ ] 테스터 12명 이상이 14일 동안 참여
- [ ] 프로덕션 액세스 신청
- [ ] 공개

### iOS
- [ ] Apple Developer 계정 가입 ($99/년)
- [ ] App Store Connect에 앱 등록
- [ ] Bundle ID 확인 (com.letslearnkorean.app)
- [ ] 개인정보 처리방침 웹페이지 준비
- [ ] 스크린샷 준비 (각 기기 크기별)
- [ ] 아이콘 준비 (1024x1024)
- [ ] Production 빌드 생성
- [ ] TestFlight 테스트 (선택)
- [ ] App Store 제출
- [ ] 심사 대기 (보통 1-3일)

---

## 🔧 유용한 명령어

### 빌드 상태 확인
```bash
eas build:list
```

### 특정 빌드 상세 확인
```bash
eas build:view [BUILD_ID]
```

### 프로젝트 정보 확인
```bash
eas project:info
```

### 인증서 관리
```bash
eas credentials
```

---

## ❗ 주의사항

### 버전 관리
업데이트를 배포할 때마다 버전을 올려야 합니다:

**app.json**
```json
{
  "expo": {
    "version": "1.0.1",  // 전체 버전
    "ios": {
      "buildNumber": "6"  // iOS 빌드 번호
    },
    "android": {
      "versionCode": 2    // Android 버전 코드
    }
  }
}
```

### 심사 거부 사유 (iOS)
- 개인정보 처리방침 누락
- 스크린샷과 실제 앱 불일치
- 충돌/버그 발생
- 필수 기능 미작동
- 부적절한 콘텐츠

### 심사 기간
- **Google Play**: 보통 1-3일
- **Apple App Store**: 보통 1-3일 (길면 1주일)

---

## 📚 추가 리소스

- [Expo 빌드 문서](https://docs.expo.dev/build/introduction/)
- [Google Play Console 헬프](https://support.google.com/googleplay/android-developer/)
- [App Store Connect 가이드](https://developer.apple.com/app-store-connect/)
- [TestFlight 가이드](https://developer.apple.com/testflight/)

---

## 🆘 문제 해결

### 빌드 실패 시
1. 빌드 로그 확인: `eas build:view [BUILD_ID]`
2. `app.json` 설정 확인
3. 의존성 문제 확인: `npm install`

### iOS 인증서 문제
- EAS가 자동으로 인증서를 관리합니다
- 수동 관리가 필요하면: `eas credentials`

### Android 서명 문제
- EAS가 자동으로 키스토어를 관리합니다
- 수동 관리가 필요하면: `eas credentials`

---

## 🎉 첫 배포 후

1. **사용자 피드백** 수집
2. **분석 도구** 연동 (Google Analytics, Firebase 등)
3. **정기 업데이트** 계획
4. **버그 수정** 및 기능 추가

행운을 빕니다! 🚀
