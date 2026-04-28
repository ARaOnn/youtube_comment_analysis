# Step 4: dashboard-ui

## 읽어야 할 파일

먼저 아래 파일들을 읽어라:

- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/UI_GUIDE.md`
- Step 1~3에서 생성된 타입과 lib 파일

## 작업

사용자 경험 중심의 대시보드 UI를 구현하라. 외부 API 통합은 최소 mockable handler 수준으로 연결하고, 실제 orchestration polish는 다음 step에서 완성한다.

구현할 컴포넌트:

- `AnalyzerForm`
  - URL 입력
  - 댓글 수 segmented control: 100/200/300, 기본 100
  - 분석 버튼
  - 입력 오류 표시
- `ConfigStatus`
  - YouTube API 키 설정 상태
  - LM Studio endpoint/model 설정 상태
  - YouTube 키 누락 시 분석 버튼 비활성화 사유 제공
- `ProgressSteps`
  - URL 확인, 댓글 수집, 댓글 정리, 감성 분류, 리포트 생성, 저장 단계 표시
  - 댓글 수집 중 `댓글 N / limit개 수집 중` 표시 지원
- `ReportDashboard`
  - 전체 분위기 한 줄 요약
  - 다음 액션 3개를 감성 차트보다 우선 표시
  - 잘한 점/개선점/감성 비율/근거 댓글/한계 표시
  - fallback 상태 표시
- `ErrorRecovery`
  - 문제, 이유, 다음 행동
  - 다시 시도/URL 수정/기본 분석 보기/설정 확인 중 상황에 맞는 action 표시
- `RecentReports`
  - 최근 리포트 최대 5개 목록
  - 클릭 시 복원 handler 지원

스타일:

- `docs/UI_GUIDE.md`를 따른다.
- 보라/인디고 AI 테마, glassmorphism, gradient orb, 과한 hero를 쓰지 않는다.
- 모바일에서 URL 입력, 댓글 수 선택, 분석 버튼이 자연스럽게 세로 배치되어야 한다.
- 색상만으로 감성을 구분하지 말고 텍스트 라벨을 함께 제공한다.

## Acceptance Criteria

```bash
npm run lint
npm run build
npm run test
```

테스트에 반드시 포함할 것:

- 기본 댓글 수 100 표시
- 100/200/300 선택 동작
- YouTube API 키 누락 시 분석 버튼 비활성화
- 진행 단계 label 렌더링
- fallback 배너 렌더링
- 오류 복구 action 렌더링
- 최근 리포트 클릭 handler 호출

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 모바일 폭에서도 텍스트가 버튼/카드 밖으로 삐져나가지 않도록 CSS를 확인한다.
3. `phases/0-mvp/index.json`의 step 4를 업데이트한다.

## 금지사항

- 랜딩 페이지를 만들지 마라. 첫 화면은 분석 도구여야 한다.
- UI 카드 안에 또 다른 장식용 카드를 중첩하지 마라.
- 기능 설명을 길게 늘어놓지 마라. 바로 입력하고 분석할 수 있어야 한다.
