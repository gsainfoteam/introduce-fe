# Infoteam 소개 사이트

GIST 정보통신 동아리 인포팀(Infoteam)을 소개하는 사이트입니다. <https://introduce.gistory.me>

## 기술 스택

| 영역                   | 사용 기술                                    |
| ---------------------- | -------------------------------------------- |
| 런타임 / 패키지 매니저 | [Bun](https://bun.sh)                        |
| UI                     | React 19 (+ React Compiler), TanStack Router |
| 빌드                   | Vite 8, TypeScript 6                         |
| 스타일                 | Tailwind CSS 4                               |
| 애니메이션             | GSAP (ScrollTrigger), Lottie                 |
| 상태 / i18n            | Jotai, i18next (ko-KR, en-US)                |
| 린트 / 포맷            | ESLint 10 (flat config), Prettier            |
| 시각 회귀 테스트       | Playwright                                   |

## 시작하기

```shell
bun install
bun run dev
```

| 명령어                            | 설명                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `bun run dev`                     | 개발 서버                                                                       |
| `bun run build`                   | 타입 검사 후 빌드 (`build/`). `VITE_MODE`로 모드 지정 (`staging`, `production`) |
| `bun run preview`                 | 빌드 결과 미리보기                                                              |
| `bun run lint`                    | ESLint                                                                          |
| `bun run format` / `format:check` | Prettier                                                                        |

## 환경 변수

`.env.development`, `.env.staging`, `.env.production`에서 `VITE_` 접두사 변수만 클라이언트에 노출됩니다. 타입은 `src/vite-env.d.ts`에 선언합니다.

## 디렉터리 구조

```text
src/
├── assets/            공용 정적 자원 (폰트, 로고, 아이콘)
├── components/common/ 공용 컴포넌트 (navbar, footer, headers 등)
├── locales/           i18n 리소스 (ko-KR, en-US)
├── pages/
│   ├── onboarding/    랜딩 페이지 (sections/ 아래에 섹션별로 분리)
│   ├── memberspage/   멤버 목록과 상세 모달
│   ├── faq/
│   └── projects/
├── router.tsx         TanStack Router 라우트 정의 (코드 기반, 랜딩 외 페이지는 lazy)
├── store/             Jotai atom, 멤버 데이터 (data.json)
├── types/             공용 타입, i18next 타입 선언
└── utils/
public/profiles/       멤버 프로필 이미지
```

- **멤버 추가/수정**: `src/store/data.json`과 `public/profiles/`를 수정합니다.
- **번역 추가**: `src/locales/*/main.json`의 키를 양쪽 언어에 같이 추가합니다. 빈 문자열(`""`)은 유효한 번역으로 취급합니다(`returnEmptyString`).

## 시각 회귀 테스트

리팩토링이나 의존성 업그레이드 시 화면이 바뀌지 않았는지 pixel 단위로 확인합니다.
4개 뷰포트(375/768/1280/1920) × 한국어/영어 × 전 페이지(온보딩 스크롤 구간별, FAQ, 프로젝트, 멤버 모달 포함)를 캡처합니다.

```shell
bunx playwright install chromium   # 최초 1회
bun run visual:baseline            # master 를 빌드해 기준 스냅샷 생성 (e2e/__snapshots__, git 무시)
bun run visual:test                # 현재 작업 트리를 빌드해 기준과 비교
```

- `visual:baseline [ref]`로 기준 커밋을 지정할 수 있습니다 (기본 `master`).
- 픽셀 diff 개수는 0으로 강제합니다. 픽셀당 색 허용 오차는 Chrome 래스터 노이즈(2/255 이하)만 흡수합니다 (`playwright.config.ts`).
- 외부 Google Fonts 요청은 결정성을 위해 테스트에서 차단합니다.

## 의존성 메모

- `lottie-react`는 2.x를 유지합니다. 3.x는 API가 바뀐 메이저입니다 (`useLottieInteractivity` 제거).
- `typescript`는 6.x입니다. `typescript-eslint`가 TS 7을 지원하면 올릴 수 있습니다.
- `eslint-plugin-react`는 ESLint 10과 호환되지 않아 제외했습니다. 훅 규칙은 `eslint-plugin-react-hooks`를 사용합니다.

## 세칙 관리

[세칙 관리 페이지](https://app.notion.com/p/27c365ea27df8016a882dbcb341911d1)에서 게시 담당자 전용 페이지로 이동해 **홈페이지에 반영하기**를 누르면 Cloudflare Pages Function이 GitHub Actions에 동기화를 요청합니다. 예약 실행은 없습니다. 일반 사이트 빌드와 방문자의 브라우저는 `src/pages/bylaws/document.json`에 저장된 마지막 게시본만 사용합니다.

### 개정 절차

1. 날짜별 보관본에 공포한 원문과 신구문대조표를 보관하고 외부 열람이 가능한지 확인합니다.
2. [인포팀 세칙 · 현행본](https://app.notion.com/p/43f365ea27df8156b84ae3362fffb26c)에서 제정일과 개정일을 `제정 YYYY.MM.DD`, `개정 YYYY.MM.DD` 형식으로 유지합니다. 개정일 다음 줄에는 해당 보관본의 페이지 멘션 하나를 둡니다. 현행본 페이지 자체를 교체하지 않습니다.
3. 목차 아래에 장과 부칙은 제목 2, 조문명은 제목 3, 내용은 일반 텍스트로 작성합니다. 항과 호의 번호를 직접 적고 줄바꿈합니다. 표와 하위 블록은 보관본에만 둡니다.
4. 원문과 대조한 뒤 관리 페이지에서 버튼을 누르고 확인합니다. 동기화가 끝날 때까지 현행본을 수정하지 않습니다.
5. [Actions 실행 결과](https://github.com/gsainfoteam/introduce-fe/actions/workflows/sync-bylaws.yml)를 확인합니다. 변경이 있으면 게시본 파일 하나만 `master`에 커밋하고 기존 Cloudflare Pages 배포가 시작됩니다. 배포 후 [홈페이지](https://gistory.me/bylaws)에서 개정일과 변경 조문, 보관본 링크를 확인합니다.

### 최초 연결

1. [Notion 개발자 설정](https://app.notion.com/developers/connections)에서 INFOTEAM 워크스페이스에 API 토큰 방식의 내부 연결을 만듭니다. 읽기 권한(Read content)만 활성화하고 Content access에서 **인포팀 세칙 · 현행본**만 선택합니다. 토큰은 [GitHub Actions 저장소 Secret](https://github.com/gsainfoteam/introduce-fe/settings/secrets/actions/new) `NOTION_BYLAWS_TOKEN`에 저장합니다.
2. [조직 소유 GitHub App](https://github.com/organizations/gsainfoteam/settings/apps/gsa-infoteam-bylaws-sync)을 `introduce-fe`에만 설치하고 저장소의 Actions에 Read and write, Metadata에 Read-only만 부여합니다. 수신 웹훅과 사용자 인증은 필요하지 않습니다. 앱을 다시 만들거나 재설치하면 `server/bylaws-github.ts`의 공개 식별자 `clientId`, `installationId`를 확인합니다.
3. [Cloudflare Pages](https://dash.cloudflare.com/) → `introduce-2025` → Settings → Variables and Secrets의 **Production**에 다음 두 값을 암호화된 Secret으로 등록합니다. 키는 저장소, 로그, `VITE_` 변수에 넣지 않습니다.
   - `BYLAWS_APP_PRIVATE_KEY`에는 앱의 Credentials → Key pairs에서 발급한 PEM을 PKCS#8 DER로 변환한 뒤 Base64 한 줄로 인코딩해 넣습니다. macOS에서는 `openssl pkcs8 -topk8 -nocrypt -in "$PEM_FILE" -outform DER | openssl base64 -A | pbcopy`로 복사할 수 있습니다. PEM 원본은 접근이 제한된 비밀 저장소에 보관합니다.
   - `BYLAWS_WEBHOOK_SECRET`에는 `openssl rand -hex 32`로 생성한 버튼 전용 키를 넣습니다.
4. 워크플로가 `master`에 병합되고 Secret이 적용된 프로덕션 배포가 완료되어야 합니다. 이미 배포한 뒤 설정했다면 재배포합니다.
5. 게시 담당자만 편집할 수 있는 별도 페이지에 `/button`으로 **홈페이지에 반영하기**를 만듭니다. 현행본 본문에는 버튼을 넣지 않습니다.
   - **Show confirmation** → “공포된 세칙을 홈페이지에 반영할까요?”
   - **Send webhook** → `https://gistory.me/api/publish-bylaws`
   - **Add custom header** → `X-Bylaws-Secret`에 웹훅 전용 키만 입력합니다. GitHub와 Notion 토큰은 입력하지 않습니다.
6. 현행본과 게시본이 일치할 때 버튼을 한 번 눌러 Actions에서 “게시본과 일치합니다.”가 뜨는지 확인합니다. 이 경우 새 커밋과 배포는 생기지 않습니다.

### 앱 인증과 키 교체

버튼 요청을 인증한 뒤에만 GitHub App으로 단기 설치 토큰을 발급합니다. 토큰은 해당 요청에서만 사용하며 개인 액세스 토큰에 의존하지 않습니다. 앱 키를 교체할 때는 기존 키를 유지한 채 새 키를 등록하고 Production을 재배포합니다. 정상 실행을 확인한 다음 기존 키를 폐기합니다.

### 오류 대응

- HTTP 202는 요청 접수를 뜻합니다. 403은 웹훅 키 불일치, 503은 서버 설정 누락, 502는 GitHub 요청 실패입니다. 앱 설치 상태, Actions 권한, 개인 키 형식, 워크플로 병합 여부를 확인하고 필요하면 Notion 웹훅을 다시 활성화합니다.
- 요청 후 수정이 감지되거나 읽기 실패, 조 번호 오류, 부칙 누락, 개정일 역행이 발생하면 커밋하지 않습니다. 원인을 고친 뒤 다시 요청합니다. 수동 복구는 Actions → Sync Infoteam bylaws → Run workflow에서 `master`를 선택하고 요청 시각을 비워 실행합니다. 커밋 이후 배포만 실패했다면 Cloudflare에서 해당 배포를 재시도합니다.
- 로컬 테스트는 `node --experimental-strip-types --test scripts/*.test.ts`로 실행합니다.
