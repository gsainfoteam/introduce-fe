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

`/bylaws`는 `src/pages/bylaws/document.json`에 저장된 마지막 게시본을 표시합니다. 방문자 브라우저와 Cloudflare 빌드는 Notion 인증 정보를 사용하지 않습니다.

### 개정 절차

1. 날짜별 보관본에 공포한 원문과 신구문대조표를 보관하고 외부 열람이 가능한지 확인합니다.
2. 인포팀 Notion의 **인포팀 세칙 · 현행본**에서 **홈페이지 반영** 체크를 먼저 해제합니다. 페이지 자체를 교체하지 않습니다.
3. 제정일과 개정일은 `제정 YYYY.MM.DD`, `개정 YYYY.MM.DD` 형식의 일반 텍스트로 유지합니다. 개정일 다음 줄에는 해당 보관본의 페이지 멘션 하나를 둡니다.
4. 목차 아래에 장과 부칙은 제목 2, 조문명은 제목 3, 내용은 일반 텍스트로 작성합니다. 항과 호의 번호를 직접 적고 줄바꿈합니다. 표와 하위 블록은 보관본에만 둡니다.
5. 원문과 대조한 뒤 **홈페이지 반영**을 체크합니다. 사이트에서 개정일과 마지막 부칙, 보관본 링크를 확인합니다.

### 연결과 운영

- Notion에서 현행본만 읽을 수 있는 내부 연결을 만들고, GitHub 저장소의 Actions secret `NOTION_BYLAWS_TOKEN`에 토큰을 등록합니다. `VITE_` 환경 변수에 저장하지 않습니다.
- `master`의 **Sync Infoteam bylaws** 워크플로가 매시 17분, 47분에 실행되도록 설정되어 있습니다. 수동 실행은 Actions → Sync Infoteam bylaws → Run workflow에서 `master`를 선택합니다.
- 체크가 켜져 있고 유효한 변경이 있을 때만 워크플로가 게시본 파일 하나를 `master`에 커밋합니다. 이후 기존 Cloudflare Pages 배포가 진행됩니다. 배포 실패 시 마지막 성공 배포를 유지하고 Cloudflare에서 재시도합니다.
- 읽기 실패, 편집 중 변경, 잘못된 장·조 번호, 부칙 누락, 개정일 역행 시 현재 게시본을 유지합니다. Actions 로그에서 실패 원인을 확인하고 현행본을 고친 뒤 다시 실행합니다. 공개 저장소의 [예약 실행](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)이 장기간 비활성 상태라면 Actions에서 활성화합니다.
- 변환 테스트는 `node --experimental-strip-types --test scripts/bylaws.test.ts`로 실행합니다. 로컬에서 연결을 확인하려면 서버용 환경 변수를 설정한 뒤 `node --experimental-strip-types scripts/sync-bylaws.ts`를 실행하고 게시본의 변경 내용을 확인합니다.
