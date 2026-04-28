# Step 1: core-types-utils

## 읽어야 할 파일

먼저 아래 파일들을 읽어라:

- `/AGENTS.md`
- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`
- `/phases/0-mvp/index.json`
- Step 0에서 생성된 `package.json`, `src/`, 테스트 설정 파일

## 작업

앱의 핵심 타입과 순수 유틸리티를 구현하라. 이 step은 외부 API 호출이나 UI 구현을 하지 않는다.

구현할 것:

- `src/types/youtube.ts`
  - YouTube 원본 응답 중 필요한 최소 타입
  - 정규화된 댓글 타입
- `src/types/analysis.ts`
  - `CommentLimit = 100 | 200 | 300`
  - 감성 라벨, 감성 결과, 통계 타입
  - 분석 상태 타입
- `src/types/report.ts`
  - 리포트, evidence, stored report 타입
- `src/lib/youtube-url.ts`
  - YouTube URL에서 `videoId` 추출
  - 지원 형식: `watch?v=`, `youtu.be/`, `shorts/`
  - trim 처리
  - 잘못된 URL은 typed error 또는 null 결과로 표현
- `src/lib/errors.ts`
  - 문서에 정의된 `AppErrorCode`
  - 사용자 메시지 매핑
  - 문제/이유/다음 행동을 포함하는 오류 표시 모델
- `src/lib/report-storage.ts`
  - localStorage 최근 리포트 최대 5개 저장/조회
  - 동일성 기준: `videoId + requestedCount`
  - storage unavailable/quota 실패를 throw 대신 결과 타입으로 반환

테스트를 먼저 작성하고 구현하라.

## Acceptance Criteria

```bash
npm run lint
npm run build
npm run test
```

테스트에 반드시 포함할 것:

- `watch?v=`, `youtu.be/`, `shorts/` URL 파싱
- query string이 추가된 URL 파싱
- 잘못된 URL/빈 URL 처리
- 댓글 수 타입/기본값 관련 유틸이 있다면 100 기본값 검증
- localStorage 최대 5개 유지
- 같은 영상/댓글 수 재분석 시 최신 항목이 앞으로 오는지 검증
- localStorage 사용 불가 시 앱 오류가 아니라 저장 실패 결과로 처리되는지 검증

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. `src/lib/`의 함수들이 DOM이나 네트워크에 불필요하게 의존하지 않는지 확인한다.
3. `phases/0-mvp/index.json`의 step 1을 업데이트한다.

## 금지사항

- 외부 API 호출을 구현하지 마라. 이유: 이 step은 순수 타입/유틸 범위다.
- UI 컴포넌트를 구현하지 마라.
- `localStorage` 실패를 앱 크래시로 만들지 마라.
