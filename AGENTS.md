# 프로젝트: YouTube Comment Insight

## 기술 스택
- Next.js App Router, 정적 export (`output: "export"`)
- TypeScript strict mode
- Tailwind CSS
- 브라우저 클라이언트 전용 앱
- YouTube Data API v3
- 로컬 LM Studio OpenAI-compatible API

## 아키텍처 규칙
- CRITICAL: API Route, Server Action, 서버 전용 백엔드 로직을 만들지 말 것. 이 앱은 정적 export 가능한 클라이언트 앱이어야 한다.
- CRITICAL: 로그인, DB, 사용자 계정, 서버 저장소를 추가하지 말 것.
- CRITICAL: `NEXT_PUBLIC_YOUTUBE_API_KEY`는 클라이언트에 노출되는 공개 키로 취급하고, 비밀키처럼 다루는 설계를 하지 말 것.
- CRITICAL: YouTube 댓글 수집과 LM Studio 분석 요청은 브라우저에서 직접 수행한다.
- CRITICAL: 사용자가 선택할 수 있는 댓글 수는 100, 200, 300개이며 기본값은 100개다.
- CRITICAL: 분석 중 새 요청이 시작되면 이전 요청 결과가 늦게 도착해도 UI에 반영하지 말 것.
- CRITICAL: LM Studio 실패, YouTube 오류, localStorage 실패를 앱 전체 크래시로 처리하지 말 것.
- CRITICAL: 모든 오류 UI에는 사용자가 다음에 할 수 있는 복구 행동을 함께 제공할 것.
- CRITICAL: 분석 진행 중에는 현재 단계와 가능한 경우 수집된 댓글 수를 보여줄 것.
- CRITICAL: 리포트 첫 화면은 다음 액션 3개와 전체 요약을 감성 차트보다 우선할 것.
- 컴포넌트는 `src/components/`, 타입은 `src/types/`, 순수 유틸리티는 `src/lib/`, 외부 API 래퍼는 `src/services/`에 분리한다.
- 리포트는 한국어 코치톤으로 작성한다.
- LM Studio 장애 시에도 규칙 기반 fallback 리포트를 보여준다.
- 최근 리포트는 브라우저 `localStorage`에 최대 5개까지 저장한다.
- YouTube API 오류는 `error.errors[].reason`을 기준으로 사용자 메시지에 매핑한다.
- 댓글 수가 20개 미만이면 리포트에 분석 한계를 명시한다.

## 개발 프로세스
- CRITICAL: 새 기능 구현 시 반드시 테스트를 먼저 작성하고, 테스트가 통과하는 구현을 작성할 것 (TDD)
- 커밋 메시지는 conventional commits 형식을 따를 것 (feat:, fix:, docs:, refactor:)
- 구현 전 `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ADR.md`, `docs/UI_GUIDE.md`를 읽고 문서와 어긋나는 결정을 하지 말 것.

## 명령어
npm run dev      # 개발 서버
npm run build    # 정적 export 가능한 프로덕션 빌드
npm run lint     # ESLint
npm run test     # 테스트
