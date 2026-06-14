# TaskMind

AI 기반 할 일 관리 웹앱. 자연어로 요청하면 Claude가 할 일을 추가·완료·삭제·수정해줍니다.

## 기술 스택

- **Frontend** — React 19 + TypeScript + Vite 8
- **상태 관리** — Zustand (+ persist 미들웨어)
- **스타일** — Tailwind CSS v4 (`@tailwindcss/vite`)
- **AI** — Anthropic Claude API (`claude-sonnet-4-20250514`), 브라우저 직접 호출
- **테스트** — Vitest (happy-dom)
- **가상 스크롤** — `@tanstack/react-virtual`

## 폴더 구조

```
src/
├── components/
│   ├── ChatPanel/      # AI 채팅 패널
│   ├── TodoPanel/      # 할 일 패널 (가상 스크롤 포함)
│   └── shared/         # ErrorBoundary, Toaster
├── store/              # Zustand 스토어 (todo, chat, toast)
├── hooks/              # useChat, useTheme
├── lib/                # claudeClient, aiCommandParser, id
└── types/              # 공통 타입
```

## 시작하기

```powershell
# 1. 의존성 설치
npm install

# 2. 환경 변수 설정
Copy-Item .env.example .env
# .env 를 열어 VITE_ANTHROPIC_API_KEY 값을 채워 넣으세요.
# 키 없이도 할 일 패널은 동작하지만, AI 채팅은 안내 화면으로 대체됩니다.

# 3. 개발 서버 실행
npm run dev
```

## 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | Vite 개발 서버 (HMR) |
| `npm run build` | 타입 체크 + 프로덕션 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과물 로컬 프리뷰 |
| `npm run lint` | ESLint |
| `npm test` | Vitest watch 모드 |
| `npm run test:run` | Vitest 1회 실행 |

## 환경 변수

| 키 | 필수 | 설명 |
| --- | --- | --- |
| `VITE_ANTHROPIC_API_KEY` | AI 채팅에 필요 | Anthropic Console에서 발급한 API 키 |

`VITE_` 접두사가 붙은 변수는 **빌드 시 브라우저 번들에 인라인**됩니다.
프로덕션 배포 시에는 키를 백엔드 프록시로 옮기는 것을 강력히 권장합니다.

## 배포

### Vercel

리포지토리 루트에 `vercel.json`이 포함되어 있어 GitHub 연동만으로 동작합니다.

1. Vercel에서 GitHub 저장소 연결.
2. 프로젝트 루트가 `taskmind/`인 경우 Project Settings → Root Directory를 `taskmind`로 지정.
3. Environment Variables에 `VITE_ANTHROPIC_API_KEY` 추가.
4. Deploy.

빌드 명령(`npm run build`), 출력 디렉터리(`dist`), SPA 라우팅 rewrite, `assets/*`의 1년 immutable 캐시는 모두 `vercel.json`에 정의되어 있습니다.

### 정적 호스팅 일반

`npm run build`의 산출물(`dist/`)을 임의 정적 호스팅에 업로드하면 됩니다.
SPA 폴백(`/(.*) → /index.html`)을 직접 설정해주세요.

## CI

`.github/workflows/ci.yml`이 `main` 브랜치 푸시 + PR에 대해 다음을 실행합니다.

```
lint → type-check → test → build
```

## 아키텍처 메모

- **상태 관리는 Zustand**. `todoStore`만 `persist`로 localStorage에 영속화. 채팅은 세션 한정.
- **AI 명령 프로토콜** — Claude는 응답 마지막에 ` ```json {"action":"add|complete|delete|update","items":[...]} ``` ` 형식의 코드 블록을 추가합니다. `aiCommandParser.parseAICommand`가 이 블록을 추출·검증해 `AICommand[]`로 변환하고, 훅이 각 명령에 대해 `todoStore.applyAICommand`를 호출합니다. 사용자 화면에는 `stripCommandBlock`으로 JSON 블록을 가린 본문만 표시됩니다.
- **스트리밍** — `claudeClient.streamChat`은 `AsyncGenerator<string>`을 반환. 첫 청크가 도달하기 전 실패하면 1회 재시도, 도중 실패는 즉시 throw.
- **성능** — `TodoItem`은 `React.memo`. 할 일이 100개를 넘으면 `@tanstack/react-virtual`로 가상 스크롤. 채팅은 DOM에 최근 50개만 유지하고 그 이전은 카운터로만 표시.
- **다크 모드** — `<html class="dark">` 클래스 토글 + `localStorage`에 영속화. `index.html`의 인라인 스크립트가 페인트 전에 클래스를 적용해 FOUC 방지.
- **접근성** — 모든 인터랙티브 요소에 `aria-label`, 진행률은 `role="progressbar"`, 토스트는 `aria-live="polite"`, 필터 버튼은 `aria-pressed`. ErrorBoundary는 폴백에 `role="alert"`.
