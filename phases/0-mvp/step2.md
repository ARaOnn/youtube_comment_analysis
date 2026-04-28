# Step 2: external-services

## 읽어야 할 파일

먼저 아래 파일들을 읽어라:

- `/AGENTS.md`
- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`
- Step 1에서 생성된 `src/types/*`, `src/lib/errors.ts`

## 작업

브라우저에서 직접 호출하는 외부 API 클라이언트를 구현하라. UI는 구현하지 않는다.

구현할 것:

- `src/services/youtube.ts`
  - `fetchVideoComments(videoId, limit, signal?)`
  - 환경변수 `NEXT_PUBLIC_YOUTUBE_API_KEY` 사용
  - `commentThreads.list` 호출
  - `part=snippet`, `textFormat=plainText`, `maxResults=100`
  - 100/200/300 제한에 맞춰 최대 1/2/3 페이지 호출
  - `nextPageToken`이 없으면 조기 종료
  - comment thread id 기준 중복 제거
  - 빈 텍스트 댓글 제외
  - 20개 이상 부분 수집이면 warning과 함께 결과 반환
  - 20개 미만 부분 수집이면 오류 반환
  - YouTube 오류 reason을 `AppErrorCode`로 매핑
- `src/services/lm-studio.ts`
  - base URL: `NEXT_PUBLIC_LM_STUDIO_BASE_URL || "http://localhost:1234/v1"`
  - model: `NEXT_PUBLIC_LM_STUDIO_MODEL`
  - `POST /chat/completions`
  - timeout 60초
  - JSON 리포트 파싱
  - 모델명 누락, fetch 실패, timeout, bad response를 typed error로 반환

테스트는 fetch mock을 사용해 작성하라.

## Acceptance Criteria

```bash
npm run lint
npm run build
npm run test
```

테스트에 반드시 포함할 것:

- limit 100/200/300별 호출 횟수
- `nextPageToken` 조기 종료
- 선택한 수보다 적은 댓글 수집
- 중복/빈 댓글 제외
- YouTube 400/403/404/network 오류 매핑
- `commentsDisabled`, `quotaExceeded`, `forbidden` reason 처리
- LM Studio 정상 JSON 응답 파싱
- LM Studio 모델명 누락
- LM Studio timeout/fetch 실패
- LM Studio JSON 파싱 실패

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. `src/services/`가 서버 전용 API나 Node 전용 모듈에 의존하지 않는지 확인한다.
3. `phases/0-mvp/index.json`의 step 2를 업데이트한다.

## 금지사항

- API Route를 만들지 마라.
- 서버에서 키를 숨기는 구조를 만들지 마라.
- 실제 `.env.local` 값을 테스트 스냅샷이나 로그에 노출하지 마라.
