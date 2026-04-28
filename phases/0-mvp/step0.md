# Step 0: project-setup

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 제품/아키텍처/UX 기준을 파악하라:

- `/AGENTS.md`
- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`
- `/docs/UI_GUIDE.md`
- `/.env.example`

## 작업

Next.js App Router 기반의 정적 export 앱 골격을 생성하라. 현재 저장소에는 앱 코드가 없으므로, MVP 구현을 위한 최소 프로젝트 구조와 개발 도구 설정을 만든다.

반드시 생성/설정할 것:

- `package.json`
  - scripts:
    - `dev`: `next dev`
    - `build`: `next build`
    - `lint`: `next lint`
    - `test`: `vitest run`
  - dependencies:
    - Next.js
    - React
    - React DOM
    - lucide-react
  - devDependencies:
    - TypeScript
    - Tailwind CSS
    - PostCSS
    - ESLint
    - Vitest
    - Testing Library packages needed for React tests
- `next.config.*`
  - `output: "export"` 설정
  - API Route/서버 기능을 추가하지 말 것
- TypeScript strict mode 설정
- Tailwind 설정
- App Router 기본 파일:
  - `src/app/layout.tsx`
  - `src/app/page.tsx`
  - `src/app/globals.css`
- 테스트 설정:
  - `vitest.config.*`
  - 테스트 setup 파일이 필요하면 추가
- `src/` 하위 기본 디렉토리:
  - `components/`
  - `lib/`
  - `services/`
  - `types/`

초기 화면은 실제 기능 전 placeholder 수준이어도 되지만, 랜딩 페이지가 아니라 분석 도구의 빈 상태여야 한다.

## Acceptance Criteria

```bash
npm install
npm run lint
npm run build
npm run test
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. `next.config.*`에 정적 export 설정이 있는지 확인한다.
3. `app/api/`가 생성되지 않았는지 확인한다.
4. `phases/0-mvp/index.json`의 step 0을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "Next.js 정적 export 앱 골격과 테스트/스타일 도구 설정 완료"`
   - 실패 → `"status": "error"`, `"error_message": "구체적 에러 내용"`
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason": "구체적 사유"`

## 금지사항

- API Route를 만들지 마라. 이유: 서버 없는 정적 export 앱이어야 한다.
- 로그인, DB, 서버 저장소를 추가하지 마라.
- 문서에 정의되지 않은 UI 라이브러리를 추가하지 마라.
- 기존 문서와 하네스 스크립트를 깨뜨리지 마라.
