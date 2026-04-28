# Architecture Decision Records

## 철학
MVP는 서버 없이 빠르게 작동하는 로컬 중심 도구를 우선한다. 사용자는 YouTube URL만 넣어 즉시 리포트를 받아야 하며, 로그인과 저장 서버 없이도 핵심 가치가 드러나야 한다. 외부 의존성은 YouTube Data API와 사용자의 로컬 LM Studio로 제한한다.

---

### ADR-001: Next.js App Router 정적 export 선택
**결정**: Next.js App Router를 사용하고 `output: "export"`로 정적 앱을 만든다.  
**이유**: React 기반 대시보드 UI를 빠르게 만들 수 있고, 서버 없이 정적 호스팅이 가능하다.  
**트레이드오프**: API Route, Server Action, 서버 환경변수, 서버 사이드 비밀키 보호를 사용할 수 없다. 따라서 모든 API 호출은 브라우저에서 일어나며 공개 가능한 키만 사용해야 한다.  
**구현 규칙**: `app/api/`를 만들지 않는다. 서버 전용 데이터 fetching에 의존하지 않는다.

### ADR-002: 브라우저 직접 YouTube Data API 호출
**결정**: YouTube 댓글 수집은 브라우저에서 `commentThreads.list`를 직접 호출한다.  
**이유**: 백엔드 서버를 만들지 않는 요구사항과 맞고, URL 입력만으로 댓글 수집을 시작할 수 있다.  
**트레이드오프**: `NEXT_PUBLIC_YOUTUBE_API_KEY`는 사용자 브라우저에 노출된다. 키는 Google Cloud HTTP referrer 제한을 전제로 사용한다. quota 초과와 권한 오류가 사용자에게 직접 노출될 수 있다.  
**구현 규칙**: YouTube API 오류는 `reason` 기반으로 사용자 메시지에 매핑한다. `commentsDisabled`, `forbidden`, `quotaExceeded`, `videoNotFound`, `badRequest` 계열을 구분한다.

### ADR-003: 댓글 수는 100/200/300개로 제한
**결정**: 사용자가 분석할 댓글 수를 100, 200, 300개 중 선택하게 하고 기본값은 100개로 둔다.  
**이유**: YouTube API 페이지 크기와 LM Studio 토큰 한계를 고려하면서 사용자가 분석 깊이를 조절할 수 있다.  
**트레이드오프**: 댓글이 매우 많은 영상의 전체 여론을 완전히 대표하지 못할 수 있다. 대신 리포트에 실제 분석 댓글 수와 한계를 표시한다.  
**구현 규칙**: 200/300개는 `nextPageToken`으로 추가 호출한다. API가 더 적은 댓글만 반환하면 가능한 만큼 분석한다.

### ADR-004: top-level 댓글만 수집
**결정**: MVP에서는 `commentThreads.list`가 반환하는 top-level 댓글만 분석한다.  
**이유**: 대댓글 전체 수집은 추가 API 호출, quota 사용량, UI 복잡도를 크게 늘린다.  
**트레이드오프**: 댓글 대화의 맥락과 제작자 답변 반응은 놓칠 수 있다.  
**구현 규칙**: 리포트에는 “대댓글 전체는 포함하지 않음”을 분석 한계로 표시한다.

### ADR-005: 로컬 LM Studio OpenAI-compatible API 사용
**결정**: 감성 분석 리포트 생성은 로컬 LM Studio의 OpenAI-compatible `POST /v1/chat/completions` API를 사용한다.  
**이유**: 서버와 로그인 없이 사용자의 로컬 모델로 한국어 코치톤 리포트를 만들 수 있다. LM Studio 공식 문서도 localhost 서버와 OpenAI-compatible endpoint 사용을 지원한다.  
**트레이드오프**: 사용자가 LM Studio를 실행해야 하며, 브라우저에서 `localhost:1234` 접근과 CORS 설정이 필요할 수 있다. 모델 성능과 한국어 품질은 사용자 로컬 모델에 의존한다.  
**구현 규칙**: endpoint 기본값은 `http://localhost:1234/v1`이다. 모델명 누락, fetch 실패, timeout, JSON 파싱 실패는 모두 fallback으로 전환한다.

### ADR-006: AI 출력은 구조화 JSON으로 요청
**결정**: LM Studio에는 구조화된 JSON 리포트를 요청한다.  
**이유**: UI가 안정적으로 `overallSummary`, `strengths`, `improvements`, `actionItems` 같은 필드를 렌더링할 수 있어야 한다.  
**트레이드오프**: 로컬 모델이 항상 완벽한 JSON을 반환하지 않을 수 있다.  
**구현 규칙**: JSON 파싱 실패 시 원문을 억지로 화면에 끼워 넣지 않고 fallback 리포트를 사용한다.

### ADR-007: 규칙 기반 fallback 분석 유지
**결정**: LM Studio 요청 전 클라이언트에서 기초 통계와 규칙 기반 감성 점수를 계산한다.  
**이유**: LM Studio가 꺼져 있거나 모델 응답이 실패해도 앱이 완전히 멈추지 않는다.  
**트레이드오프**: fallback 분석은 AI 리포트보다 덜 정교하며, 문맥/풍자/복합 감정을 잘못 해석할 수 있다.  
**구현 규칙**: fallback 리포트는 자신이 규칙 기반이라는 점을 표시하고 과도한 확신 표현을 피한다.

### ADR-008: 최근 리포트 localStorage 저장
**결정**: 최근 리포트는 브라우저 `localStorage`에 최대 5개까지 저장한다.  
**이유**: 서버 없이도 사용자가 새로고침 후 최근 결과를 다시 볼 수 있다.  
**트레이드오프**: 같은 브라우저와 기기에서만 유지되며, 사용자가 브라우저 데이터를 삭제하면 사라진다. 댓글 샘플이 로컬에 저장될 수 있다.  
**구현 규칙**: localStorage 실패는 분석 실패가 아니다. 저장 실패는 작게 안내하고 현재 리포트 표시를 유지한다.

### ADR-009: 전역 상태 라이브러리 미도입
**결정**: MVP에서는 Zustand, Redux 같은 전역 상태 라이브러리를 도입하지 않는다.  
**이유**: 단일 대시보드 앱이고 상태 범위가 URL 입력, 분석 진행, 리포트 결과에 한정된다.  
**트레이드오프**: 기능이 커지면 상태 관리 코드가 복잡해질 수 있다.  
**구현 규칙**: 기본은 `useState`/`useMemo`, 분석 단계는 필요 시 `useReducer`를 사용한다.

### ADR-010: PDF/공유/서버 저장 제외
**결정**: MVP에서는 PDF 내보내기, 공유 링크, 서버 저장을 제공하지 않는다.  
**이유**: 첫 버전의 핵심 가치는 URL 입력 후 빠른 댓글 리포트 생성이다.  
**트레이드오프**: 리포트를 외부에 전달하거나 장기 보관하기 어렵다.  
**구현 규칙**: UI에 비활성 기능 버튼을 미리 배치하지 않는다.

### ADR-011: UX 우선 진행 상태 표시
**결정**: 분석 단계는 하나의 로딩 스피너가 아니라 단계별 진행 상태로 표시한다.  
**이유**: 댓글 수집과 로컬 모델 응답은 사용자의 환경에 따라 느릴 수 있으므로, 현재 무슨 일이 일어나는지 보여줘야 이탈과 오해를 줄일 수 있다.  
**트레이드오프**: 상태 모델과 UI가 조금 더 복잡해진다.  
**구현 규칙**: URL 확인, 댓글 수집, 정규화, 감성 분류, LM Studio 리포트 생성, 저장 단계를 구분한다.

### ADR-012: 리포트는 액션 우선으로 구성
**결정**: 리포트 첫 화면은 감성 차트보다 전체 요약과 다음 액션 3개를 우선 배치한다.  
**이유**: 사용자는 분석 자체보다 다음 콘텐츠를 어떻게 개선할지가 더 중요하다.  
**트레이드오프**: 데이터 시각화의 존재감은 줄어들 수 있다.  
**구현 규칙**: 감성 비율은 상단 보조 지표로 제공하고, 액션 아이템은 첫 화면에서 바로 보여준다.

### ADR-013: 모든 오류는 복구 행동을 포함
**결정**: 오류 메시지는 문제 설명, 가능한 이유, 다음 행동을 함께 제공한다.  
**이유**: 이 앱은 서버 운영자가 개입하지 않으므로 사용자가 스스로 설정과 재시도를 해결할 수 있어야 한다.  
**트레이드오프**: 오류 메시지와 상태 설계가 더 상세해진다.  
**구현 규칙**: 주요 오류 UI에는 다시 시도, URL 수정, API 키 확인, LM Studio 확인, 기본 분석 보기 중 적절한 행동을 제공한다.

### ADR-014: 분석 신뢰도와 한계를 명시
**결정**: 리포트에는 댓글 수, 부분 수집 여부, fallback 여부, 대댓글 제외 같은 분석 한계를 명시한다.  
**이유**: 사용자가 AI 결과를 과신하지 않고 적절한 맥락에서 해석해야 한다.  
**트레이드오프**: 리포트가 약간 덜 단정적으로 보일 수 있다.  
**구현 규칙**: 댓글 20개 미만, 부분 수집, fallback, 다국어/짧은 댓글 위주는 경고 또는 낮은 신뢰도 표시를 포함한다.

## 참고 문서
- [YouTube Data API commentThreads.list](https://developers.google.com/youtube/v3/docs/commentThreads/list)
- [YouTube Data API Errors](https://developers.google.com/youtube/v3/docs/errors)
- [LM Studio Local API Server](https://lmstudio.ai/docs/developer/core/server)
- [LM Studio OpenAI Compatibility API](https://lmstudio.ai/docs/app/api/endpoints/openai/)
