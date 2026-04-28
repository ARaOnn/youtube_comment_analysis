# Step 5: integration-polish

## 읽어야 할 파일

먼저 아래 파일들을 읽어라:

- `/AGENTS.md`
- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`
- `/docs/UI_GUIDE.md`
- Step 1~4에서 생성된 모든 `src/` 파일
- `/.env.example`

## 작업

MVP를 실제로 동작하는 단일 대시보드 앱으로 통합하고 polish하라.

구현할 것:

- `src/app/page.tsx`에서 전체 분석 흐름 orchestration
  - URL 검증
  - 댓글 수집
  - 정규화/통계/감성 분석
  - LM Studio 리포트 생성
  - 실패 시 fallback 리포트 생성
  - recent reports 저장
- `AbortController` 또는 request id로 늦게 도착한 이전 요청 무시
- 분석 상태별 UX label 연결
- 부분 수집 warning 표시
- 댓글 20개 미만 warning 표시
- LM Studio 실패 시 fallback 리포트 표시와 재시도 동선
- 최근 리포트 복원
- `.env.example`이 실제 필요한 환경변수와 일치하는지 확인
- README가 없다면 간단한 실행 안내 `README.md` 추가
  - `.env.local` 설정
  - LM Studio 실행
  - `npm run dev`
  - 정적 build

최종 앱은 사용자가 URL을 넣고 100/200/300개를 선택해 분석을 실행할 수 있어야 한다.

## Acceptance Criteria

```bash
npm run lint
npm run build
npm run test
```

가능하면 수동 smoke test:

1. `.env.local`에 YouTube API 키, LM Studio base URL, model이 있는지 확인한다.
2. `npm run dev`를 실행한다.
3. 공개 YouTube URL을 입력한다.
4. 100개 댓글 분석을 실행한다.
5. 진행 단계가 표시되는지 확인한다.
6. 리포트에 전체 요약, 다음 액션 3개, 잘한 점, 개선점, 감성 비율, 근거 댓글, 분석 한계가 표시되는지 확인한다.

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. `app/api/`가 없는지 확인한다.
3. `next.config.*`에 `output: "export"`가 유지되는지 확인한다.
4. `phases/0-mvp/index.json`의 step 5를 업데이트한다.

## 금지사항

- 서버 API를 추가하지 마라.
- 로그인, DB, 서버 저장소를 추가하지 마라.
- `.env.local` 값을 커밋하거나 출력하지 마라.
- 실패 상태에서 빈 화면만 보여주지 마라.
