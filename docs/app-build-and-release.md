# 봄봄 앱 빌드·테스트·배포 가이드

프론트엔드 경험이 없어도 따라 할 수 있도록 정리한 문서입니다. 봄봄 앱(`app/`)을 내 휴대폰에
설치해 보거나, TestFlight로 테스트하거나, 스토어에 배포할 때 이 순서를 따릅니다.

## 1. 먼저 알아둘 것

### 봄봄 앱은 웹 화면을 담은 껍데기입니다

봄봄 앱은 앱 안에서 봄봄 웹사이트를 띄우는 **WebView 앱**입니다. 화면 대부분은 웹(`web/`)이고,
앱 코드(`app/`)는 로그인, 푸시 알림, 강제 업데이트처럼 휴대폰 기능이 필요한 부분만 맡습니다.

| 무엇이 바뀌었나 | 앱을 새로 배포해야 하나 |
| --- | --- |
| 웹 화면·기능(`web/`, `shared/`) | 아니요. 웹이 배포되면 이미 설치된 앱에도 바로 반영됩니다 |
| 앱 화면·로직 코드(`app/app/`, `app/components/` 등 JS·TS 코드)만 | 스토어 빌드 없이 OTA 업데이트로 배포할 수 있습니다(6장) |
| 앱 설정(`app/app.config.ts`, `app/plugins/`), 앱 아이콘·스플래시, 네이티브 코드가 있는 라이브러리 추가·업그레이드 | 예. 버전을 올리고 새로 빌드해서 스토어에 올려야 합니다(4-1) |

> 웹 수정만 확인하려면 이 문서의 빌드 과정이 필요 없습니다. 스토어에서 받은 봄봄 앱이나
> TestFlight 앱을 열면 운영 웹(`www.bombom.news`)이 보입니다.

### 어떤 빌드가 어떤 웹을 보여 주나

같은 앱이라도 빌드 방법에 따라 앱 안에 뜨는 웹 주소가 다릅니다.

| 빌드 방법 | 앱 안에 뜨는 웹 | 설정 위치 |
| --- | --- | --- |
| 내 컴퓨터에서 실행(3장) | `http://localhost:3000` (내 컴퓨터에서 켠 웹) | `app/.env` |
| TestFlight·Play 내부 테스트·스토어(4장, `production`) | `https://www.bombom.news` (운영) | EAS 환경 변수 `production` |

> 봄봄은 개발용 앱을 따로 배포하지 않습니다. 실기기 테스트도 운영과 같은 빌드를 TestFlight·Play 내부
> 테스트로 설치해 합니다. `app/eas.json`의 `development`·`preview` profile은 쓰지 않습니다. 이 빌드는
> 개발 서버 웹을 띄우면서 알림 토큰은 운영 API에 등록하므로, 개발 서버 회원 ID가 운영 회원 ID와
> 섞일 수 있습니다.

### 용어

| 용어 | 뜻 |
| --- | --- |
| EAS | Expo가 제공하는 앱 빌드·제출 클라우드 서비스. 봄봄 프로젝트는 `antarctica-bombom` 계정에 있습니다 |
| 빌드 profile | `app/eas.json`에 정의한 빌드 종류. `development`, `preview`, `production` 세 가지가 있습니다 |
| 버전 | 사용자에게 보이는 앱 버전(예: `1.1.12`). `app/package.json`의 `version`이 원본입니다 |
| 빌드 번호 | 같은 버전 안에서 빌드를 구분하는 번호. EAS가 자동으로 1씩 올리므로 직접 바꾸지 않습니다 |
| OTA 업데이트 | 스토어 심사 없이 이미 설치된 앱의 JS 코드만 바꾸는 배포. EAS Update를 씁니다(6장) |
| runtime version | OTA 업데이트를 받을 수 있는 빌드를 가르는 값. 봄봄은 버전과 같은 값을 씁니다(`app/app.config.ts`의 `runtimeVersion.policy: 'appVersion'`) |
| TestFlight | 애플의 출시 전 테스트 앱. App Store 심사 전에 팀원 휴대폰에 설치할 수 있습니다 |
| 내부 테스트 트랙 | Google Play의 출시 전 테스트 채널. TestFlight의 Android 버전이라고 보면 됩니다 |
| prebuild | `app.config.ts`를 읽어 `app/ios/`, `app/android/` 네이티브 폴더를 새로 만드는 과정 |

## 2. 처음 한 번만 준비하기

### 필요한 것

| 준비물 | 필요한 작업 | 비고 |
| --- | --- | --- |
| Mac | iOS 관련 전부 | Android만 다룬다면 Windows도 가능 |
| Node.js 22 | 전부 | 버전은 저장소 루트 `.nvmrc` 기준. `nvm use`로 맞춥니다 |
| pnpm 10 | 전부 | `corepack enable` 후 저장소 루트에서 `pnpm -v` 확인 |
| EAS CLI | 4·6·7장 | `npm install -g eas-cli` |
| Expo 계정 + `antarctica-bombom` 초대 | 4·6·7장 | 프론트엔드 팀원에게 초대 요청([7-1](#7-1-접근-권한)) |
| Apple Developer 팀 멤버 권한 | iOS 4·5장 | App Store Connect 접근 포함 |
| Google Play Console 권한 | Android 4·5장 | |
| Xcode | iOS 3장 | App Store에서 설치 후 한 번 실행해 추가 구성요소 설치 |
| Android Studio | Android 3장 | Android SDK와 `adb` 포함 |

### 저장소에 없는 비밀 파일 받기

아래 파일은 비밀 정보라 Git에 올리지 않습니다. 필요한 파일만 프론트엔드 팀원에게 받아 **`app/` 폴더
바로 아래**에 둡니다. 받은 파일은 절대 커밋하지 않습니다(`.gitignore`에 등록되어 있습니다).

| 파일 | 필요한 때 |
| --- | --- |
| `app/.env` | 내 컴퓨터에서 실행(3장) |
| `app/google-services.json` | Android를 내 컴퓨터에서 실행(3장) |
| `app/GoogleService-Info.plist` | iOS를 내 컴퓨터에서 실행(3장) |
| `app/google-play-service-account.json` | Android 스토어 자동 제출(4장) |

`google-services.json`과 `GoogleService-Info.plist`는 Firebase(푸시 알림, 강제 업데이트) 설정입니다.
EAS 클라우드 빌드(4장)는 이 파일 대신 EAS에 저장해 둔 파일을 씁니다. 배포할 때 `.gitignore`를 풀거나
파일을 따로 올리지 않습니다([7-4](#7-4-firebase-설정-파일)).

### 설치와 로그인

저장소 루트에서 실행합니다.

```bash
nvm use
pnpm install
eas login      # Expo 계정으로 로그인
eas whoami     # 로그인한 계정 확인
```

## 3. 내 컴퓨터에 연결해 실행하기 (앱 코드를 고치는 중일 때)

앱 코드를 바꾸고 바로 확인할 때 씁니다. 앱이 내 컴퓨터에서 켠 웹(`localhost:3000`)을 띄우므로
**웹 개발 서버를 먼저 켭니다.**

```bash
# 터미널 1: 웹 개발 서버 (저장소 루트)
pnpm web:start
```

### Android 실기기(USB)

1. 휴대폰에서 **개발자 옵션 → USB 디버깅**을 켭니다. (설정 → 휴대전화 정보 → 빌드 번호를 7번 누르면
   개발자 옵션이 생깁니다.)
2. USB로 연결하고 휴대폰에 뜨는 "USB 디버깅 허용"을 승인합니다.
3. 다른 터미널에서 실행합니다.

```bash
adb devices                         # 휴대폰이 목록에 보이면 연결 성공
adb reverse tcp:3000 tcp:3000       # 휴대폰의 localhost:3000을 내 컴퓨터로 연결
pnpm app:android                    # 앱을 빌드해 휴대폰에 설치하고 실행
```

`adb reverse`는 USB를 다시 꽂을 때마다 다시 실행합니다. 빠뜨리면 앱에 흰 화면만 보입니다.

### iOS 시뮬레이터

```bash
pnpm app:ios
```

처음 실행은 10분 이상 걸릴 수 있습니다. 시뮬레이터는 Mac의 `localhost`를 그대로 쓰므로 추가
설정이 없습니다.

### iPhone 실기기

iPhone에서는 Mac의 `localhost`에 접근할 수 없고, Xcode 서명 설정도 필요합니다. iPhone으로 확인할
때는 [4장 TestFlight](#4-testflight와-play-내부-테스트에-올리기)로 설치합니다.

### 수정이 바로 반영되지 않을 때

| 바꾼 것 | 반영 방법 |
| --- | --- |
| `app/app/`, `app/components/` 등 화면·로직 코드 | 저장하면 자동 반영. 안 되면 터미널에서 `r` |
| `app/app.config.ts`, `app/plugins/`, 새 라이브러리, 아이콘 | `pnpm app:android` / `pnpm app:ios`를 다시 실행 |

> `app/ios/`, `app/android/` 폴더는 빌드할 때마다 새로 만들어집니다. 이 폴더 안을 직접 고치면
> 다음 빌드에서 사라집니다. 네이티브 설정은 `app/app.config.ts`에서 바꿉니다.

## 4. TestFlight와 Play 내부 테스트에 올리기

스토어에 올리는 것과 같은 빌드(`production`)를 만들어 출시 전에 테스트합니다. 앱 안에는 운영 웹
(`www.bombom.news`)이 뜹니다. 이 단계까지는 일반 사용자에게 공개되지 않습니다.

### 4-1. 버전 정하기

| 상황 | 할 일 |
| --- | --- |
| 새 버전을 스토어에 내려는 경우 | `app/package.json`의 `version`을 올리는 PR을 dev에 머지합니다(예: [#390](https://github.com/Bombom-Team/client/pull/390)) |
| 네이티브가 바뀐 경우(1장 표의 "버전을 올리고 새로 빌드" 항목) | TestFlight만 다시 올리더라도 **반드시 버전을 올립니다** |
| 네이티브는 그대로이고 같은 버전으로 TestFlight만 다시 올리는 경우 | 버전을 그대로 둡니다. 빌드 번호는 EAS가 자동으로 올립니다 |

iOS와 Android 버전은 같게 맞춥니다.

버전이 곧 runtime version이라 같은 버전의 빌드는 모두 같은 OTA 업데이트를 받습니다. 네이티브를 바꾸고
버전을 그대로 두면, 바뀐 네이티브에 맞춘 JS가 이전 빌드에도 내려가 앱이 실행되지 않을 수 있습니다.
누가 빌드해도 같은 값이 나오도록 fingerprint 대신 버전을 쓰고 있으므로, 이 규칙은 사람이 지킵니다.

### 4-2. 어느 코드로 빌드할지 맞추기

EAS는 **명령을 실행한 내 컴퓨터의 현재 코드**를 그대로 빌드합니다. 지금까지 스토어 빌드는 dev를
main에 머지한 뒤 main에서 만들었습니다.

```bash
git switch main
git pull
git status      # 수정 중인 파일이 없어야 합니다
pnpm install
```

### 4-3. 빌드하고 제출하기

저장소 루트에서 실행합니다. 각 명령이 EAS 클라우드 빌드와 스토어 업로드를 한 번에 합니다.

```bash
pnpm --filter app submit:ios        # iOS → App Store Connect(TestFlight)
pnpm --filter app submit:android    # Android → Google Play 내부 테스트 트랙
```

- 빌드 진행 상황은 터미널에 나오는 링크나 [expo.dev 빌드 목록](https://expo.dev/accounts/antarctica-bombom/projects/bombom/builds)에서 봅니다.
- 처음 실행하면 Apple 계정 로그인, 인증서 사용 여부 등을 묻습니다. 기존 설정을 그대로 쓰는 쪽(기본값)을 고릅니다.

### 4-4. 테스트 앱 설치하기

| 플랫폼 | 테스트하는 사람이 할 일 |
| --- | --- |
| iOS | App Store에서 **TestFlight** 앱을 설치합니다. App Store Connect → 봄봄 → TestFlight에 테스터로 등록되면 초대 메일이 오고, TestFlight 앱에서 봄봄을 설치합니다. 업로드 후 애플 처리에 10~30분 걸립니다 |
| Android | Play Console → 봄봄 → 테스트 → 내부 테스트의 테스터 목록에 Google 계정을 추가하고, 그 화면의 참여 링크를 휴대폰에서 열어 Play 스토어로 설치합니다 |

## 5. 스토어에 출시하기

4장에서 올린 빌드를 테스트한 뒤 진행합니다.

### iOS (App Store)

1. [App Store Connect](https://appstoreconnect.apple.com) → 앱 → 봄봄 → 새 버전 추가(4-1에서 정한 버전).
2. "이 버전의 새로운 기능"을 쓰고, **빌드**에서 4장에서 올린 빌드를 고릅니다.
3. **심사에 제출**합니다. 심사는 보통 하루~이틀 걸립니다.

### Android (Google Play)

1. [Play Console](https://play.google.com/console) → 봄봄 → 테스트 → 내부 테스트.
2. 테스트한 출시 버전에서 **프로덕션으로 승격**을 고릅니다.
3. 출시 노트를 쓰고 검토 후 출시합니다.

### 강제 업데이트 (필요할 때만)

예전 버전 사용자를 반드시 새 버전으로 올려야 할 때 씁니다. 앱은 실행할 때 Firebase Remote Config의
`ios_min_version`, `android_min_version` 값과 자기 버전을 비교해, 더 낮으면 업데이트 화면만 보여 줍니다
(`app/hooks/useForceUpdate.ts`).

- 값은 Firebase 콘솔 → Remote Config에서 바꿉니다.
- **스토어에서 새 버전이 실제로 받아지는 것을 확인한 뒤에** 올립니다. 먼저 올리면 사용자가 받을 수
  없는 버전으로 업데이트하라는 화면에 갇힙니다.

## 6. 스토어 빌드 없이 앱 코드 배포하기 (OTA 업데이트)

앱 화면·로직 코드(JS·TS)만 바꿨을 때 스토어 심사 없이 배포합니다. 사용자가 앱을 다시 열면 새 코드를
받습니다. 네이티브가 바뀌었다면 이 방법을 쓰지 않고 4장으로 새로 빌드합니다(1장 표).

### 6-1. 누가 받나

OTA 업데이트는 아래 조건을 **모두** 만족하는 빌드에만 내려갑니다.

| 조건 | 설명 |
| --- | --- |
| OTA 설정이 들어간 빌드 | `expo-updates`가 들어간 `1.1.13` 빌드부터입니다. 그 전 스토어 빌드는 받지 않습니다 |
| channel이 `production` | `app/eas.json`의 `production` profile로 만든 빌드(4장)입니다 |
| runtime version(= 버전)이 같음 | 업데이트를 올릴 때 `app/package.json`의 `version`과 같은 버전의 빌드만 받습니다 |

그래서 **스토어에 나가 있는 버전과 같은 버전의 코드에서** 올립니다. dev에서 이미 다음 버전으로 올렸다면
dev에서 올린 업데이트는 아직 아무도 받지 않습니다.

### 6-2. 올리기

EAS Update는 빌드처럼 **명령을 실행한 내 컴퓨터의 현재 코드**를 올립니다. 4-2처럼 올릴 코드로 맞춘 뒤
저장소 루트에서 실행합니다.

```bash
pnpm --filter app update:production
```

- JS 번들은 내 컴퓨터에서 만들고, 환경 변수는 EAS `production` 환경 값을 씁니다(7-3).
- 이어서 Sentry에 source map을 올립니다.
- 올라간 업데이트는 [expo.dev 업데이트 목록](https://expo.dev/accounts/antarctica-bombom/projects/bombom/updates)에서 봅니다.

## 7. EAS 설정 (설정을 확인하거나 바꿀 때)

EAS는 봄봄 앱의 클라우드 빌드, 빌드 번호 관리, 서명 인증서 보관, 스토어 제출, 빌드용 환경 변수 보관을
맡습니다. 4장의 `submit:ios`·`submit:android`는 아래 설정이 갖춰져 있어야 동작합니다. 새로 세팅할 것은
없고, 권한을 받고 현재 설정을 확인하거나 값을 바꿀 때 이 장을 봅니다.

### 7-1. 접근 권한

| 필요한 것 | 받는 방법 |
| --- | --- |
| Expo 계정 | [expo.dev](https://expo.dev)에서 가입합니다 |
| `antarctica-bombom` 조직 멤버 | 기존 멤버에게 expo.dev → `antarctica-bombom` → Members에서 초대해 달라고 요청합니다. 빌드와 환경 변수 수정이 가능한 역할인지 함께 확인합니다 |

```bash
eas login
eas whoami                  # 로그인한 계정
cd app && eas project:info  # @antarctica-bombom/bombom 이 나오면 연결 완료
```

프로젝트 연결 정보는 `app/app.config.ts`의 `owner`와 `extra.eas.projectId`에 이미 있으므로
`eas init`을 실행하지 않습니다.

### 7-2. 빌드·제출 설정 (`app/eas.json`)

| 설정 | 뜻 |
| --- | --- |
| `cli.appVersionSource: "remote"` | 빌드 번호를 EAS 서버가 기억합니다. 저장소에는 빌드 번호가 없습니다 |
| `build.production.autoIncrement` | 빌드할 때마다 빌드 번호를 1 올립니다 |
| `build.production.channel: "production"` | 이 빌드가 받을 OTA 업데이트 channel입니다(6장) |
| `build.production.environment: "production"` | 7-3의 EAS `production` 환경 변수를 씁니다 |
| `build.production.env.SENTRY_RN_REQUIRE_PLUGIN_CONFIG` | Sentry 설정이 빠졌으면 빌드를 멈춥니다(8장 표의 Sentry 오류) |
| `submit.production.ios.ascAppId` | 봄봄의 App Store Connect 앱 ID |
| `submit.production.android.serviceAccountKeyPath` | Play Console 업로드용 키 파일 경로. 이 파일은 EAS가 아니라 **명령을 실행하는 컴퓨터**에 있어야 합니다(2장 비밀 파일) |
| `submit.production.android`에 `track` 없음 | Expo 기본값인 내부 테스트(`internal`) 트랙으로 올라갑니다 |
| `build.development`, `build.preview` | 현재 쓰지 않습니다(1장) |

사용자에게 보이는 버전은 `eas.json`이 아니라 `app/package.json`의 `version`에서 바꿉니다(4-1).

### 7-3. 환경 변수

EAS 클라우드 빌드는 `app/.env`를 쓰지 않습니다. `.env`는 Git에 없어서 EAS에 올라가지 않고, 대신 EAS
`production` 환경에 저장된 값을 씁니다. 값을 바꾸면 **새로 빌드해 배포해야** 앱에 반영됩니다.

2026-12-07 기준 `production` 환경 변수입니다.

| 변수 | 쓰임 |
| --- | --- |
| `EXPO_PUBLIC_WEB_URL` | 앱이 띄우는 웹 주소 |
| `EXPO_PUBLIC_API_BASE_URL` | 앱이 직접 부르는 API(알림 토큰 등록) |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google 로그인 |
| `EXPO_PUBLIC_SENTRY_DSN`, `EXPO_PUBLIC_SENTRY_ENVIRONMENT` | 앱 오류를 Sentry로 보냄 |
| `SENTRY_RN_ORG`, `SENTRY_RN_PROJECT`, `SENTRY_AUTH_TOKEN` | 빌드할 때 Sentry에 오류 추적용 파일(source map) 업로드 |
| `GOOGLE_SERVICES_JSON`, `GOOGLE_SERVICE_INFO_PLIST` | Firebase 설정 파일(7-4) |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`, `EXPO_PUBLIC_BUNDLE_IDENTIFIER`, `EXPO_PUBLIC_PROD_WEB_URL` | 현재 앱 코드에서 쓰지 않습니다 |

`EXPO_PUBLIC_`으로 시작하는 값은 앱 안에 그대로 들어가 누구나 꺼내 볼 수 있습니다. 비밀번호나 토큰은
`EXPO_PUBLIC_` 이름으로 넣지 않습니다.

변수를 만들 때 고르는 공개 범위(`--visibility`)는 다음과 같습니다.

| 공개 범위 | 뜻 |
| --- | --- |
| `plaintext` | expo.dev, CLI, 빌드 로그에서 값이 보입니다 |
| `sensitive` | 빌드 로그에서는 가려집니다. expo.dev에서는 토글로 볼 수 있고 CLI에서도 보입니다 |
| `secret` | 저장한 뒤에는 expo.dev와 CLI에서도 볼 수 없고 빌드 서버에서만 읽힙니다. 원본 값이나 파일은 따로 보관합니다 |

자주 쓰는 명령입니다. `app/`에서 실행합니다. expo.dev → `bombom` 프로젝트 → Environment variables
화면에서도 같은 작업을 할 수 있습니다.

```bash
cd app
eas env:list --environment production                     # 목록과 값 보기(secret은 가려짐)
eas env:create --name 변수명 --value 값 --environment production --visibility sensitive   # 새로 만들기
eas env:create --force --name 변수명 --value 새값 --environment production --visibility sensitive  # 덮어쓰기
eas env:delete production --variable-name 변수명            # 지우기
```

### 7-4. Firebase 설정 파일

`google-services.json`(Android)과 `GoogleService-Info.plist`(iOS)는 EAS `production` 환경에
file 타입 secret 변수로 저장되어 있습니다.

| 변수 | 저장된 파일 |
| --- | --- |
| `GOOGLE_SERVICES_JSON` | `google-services.json` |
| `GOOGLE_SERVICE_INFO_PLIST` | `GoogleService-Info.plist` |

- 변수에 저장되는 것은 파일 내용이고, 빌드할 때 빌드 서버가 그 내용으로 파일을 만든 뒤 변수에
  **파일 경로**를 넣습니다.
- `app/app.config.ts`의 `googleServicesFile`은 이 경로를 쓰고, 변수가 없으면(내 컴퓨터 실행)
  `app/` 아래 파일을 씁니다.
- Firebase 콘솔에서 설정 파일을 새로 받았다면 `app/`에 두고 EAS 값도 덮어씁니다.

  ```bash
  cd app
  eas env:create --force --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --environment production --visibility secret
  eas env:create --force --name GOOGLE_SERVICE_INFO_PLIST --type file --value ./GoogleService-Info.plist --environment production --visibility secret
  ```

### 7-5. 서명 인증서

스토어에 올리는 앱은 "이 회사가 만든 앱"임을 증명하는 인증서로 서명해야 합니다. 봄봄은 이 인증서를
저장소가 아니라 EAS 서버에 보관합니다(저장소에 `app/credentials.json`이 없으면 EAS 보관분을 씁니다).

| 플랫폼 | EAS에 보관된 것 |
| --- | --- |
| iOS | 배포 인증서, 프로비저닝 프로필(App Store 배포용) |
| Android | 업로드 keystore |

```bash
cd app
eas credentials    # 플랫폼과 profile(production)을 골라 현재 인증서를 확인
```

- 확인만 하고, 인증서를 지우거나 새로 만들지 않습니다. 특히 Android keystore를 지우면 기존 앱에
  업데이트를 올릴 수 없게 될 수 있습니다. 바꿔야 하면 먼저 팀에 공유합니다.
- iOS 제출에 쓰는 App Store Connect API Key도 `eas credentials`의 iOS 메뉴에서 등록 여부를 볼 수
  있습니다. 등록되어 있지 않으면 `submit:ios` 실행 중에 Apple 계정 로그인을 묻습니다.

## 8. 자주 막히는 곳

| 증상 | 원인과 해결 |
| --- | --- |
| 앱이 흰 화면만 보여 줌(3장) | 웹 개발 서버(`pnpm web:start`)가 꺼져 있거나, Android에서 `adb reverse tcp:3000 tcp:3000`을 안 했습니다 |
| `adb: command not found` | Android Studio의 SDK `platform-tools`가 PATH에 없습니다. Android Studio → Settings → Android SDK에서 경로를 확인해 PATH에 추가합니다 |
| `adb devices`에 기기가 안 보임 | USB 디버깅 허용 팝업을 승인하지 않았거나, 충전 전용 케이블입니다 |
| `google-services.json` / `GoogleService-Info.plist`를 찾을 수 없다는 오류 | 내 컴퓨터 실행이면 2장의 비밀 파일이 `app/` 바로 아래에 없습니다. EAS 빌드면 `eas env:list --environment production`에 `GOOGLE_SERVICES_JSON`, `GOOGLE_SERVICE_INFO_PLIST`가 있는지 확인합니다 |
| `Runtime Sentry is enabled but requires SENTRY_RN_ORG, SENTRY_RN_PROJECT` | EAS 환경 변수에 Sentry 설정이 빠졌습니다. 프론트엔드 팀원에게 알립니다 |
| `app.config.ts`를 고쳤는데 그대로임 | 3장 표처럼 다시 빌드해야 반영됩니다 |
| OTA 업데이트를 올렸는데 앱에 반영되지 않음 | 6-1의 조건을 확인합니다. 특히 올린 코드의 `app/package.json` 버전과 스토어 빌드 버전이 같은지 봅니다. 앱은 실행할 때 최대 3초 동안 업데이트를 확인하고, 그 안에 못 받으면 다음 실행 때 적용합니다(`app/app.config.ts`의 `updates.fallbackToCacheTimeout`). 앱을 완전히 종료했다가 두 번 열어 봅니다 |
| EAS 명령에서 권한 오류 | `eas whoami`로 계정을 확인하고, `antarctica-bombom` 초대를 받았는지 확인합니다 |
| TestFlight에 빌드가 안 보임 | 애플 처리 중입니다. App Store Connect → TestFlight에서 상태를 확인합니다 |

## 참고

- 앱 설정 원본: `app/app.config.ts`, 빌드 profile: `app/eas.json`, 실행 명령: `app/package.json`의 `scripts`
- 네이티브 설정을 바꾸는 규칙: [CONVENTIONS.md의 app 네이티브 설정과 prebuild](../.ai/CONVENTIONS.md#app-네이티브-설정과-prebuild)
- Expo 공식 문서: [EAS Submit](https://docs.expo.dev/submit/introduction/), [EAS 환경 변수](https://docs.expo.dev/eas/environment-variables/)
