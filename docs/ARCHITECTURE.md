# 아키텍처

## 원칙
- 앱은 Next.js 정적 export로 배포 가능한 클라이언트 전용 앱이다.
- API Route, Server Action, DB, 인증 서버를 만들지 않는다.
- 외부 호출은 브라우저에서 직접 수행한다.
- API 키는 클라이언트 공개 키로 취급하고, 숨길 수 있다고 가정하지 않는다.
- 순수 로직은 테스트 가능한 함수로 분리한다.
- 네트워크 실패와 LM Studio 실패는 앱 전체 실패가 아니라 degrade 가능한 상태로 처리한다.

## 디렉토리 구조
```
src/
├── app/
│   ├── layout.tsx          # 전역 metadata, font, shell
│   ├── page.tsx            # 단일 대시보드 진입점
│   └── globals.css         # Tailwind global styles
├── components/
│   ├── AnalyzerForm.tsx    # URL 입력, 댓글 수 선택, 실행 버튼
│   ├── ConfigStatus.tsx    # API 키와 LM Studio 설정 상태 표시
│   ├── ProgressSteps.tsx   # 분석 단계와 진행량 표시
│   ├── ReportDashboard.tsx # 리포트 전체 렌더링
│   ├── SentimentSummary.tsx
│   ├── InsightSection.tsx
│   ├── CommentSamples.tsx
│   ├── ErrorRecovery.tsx
│   └── RecentReports.tsx
├── lib/
│   ├── youtube-url.ts      # videoId 파싱과 URL 검증
│   ├── sentiment.ts        # 규칙 기반 감성 분석
│   ├── report-fallback.ts  # fallback 리포트 생성
│   ├── report-storage.ts   # localStorage 저장/조회
│   └── errors.ts           # 앱 오류 타입과 메시지 매핑
├── services/
│   ├── youtube.ts          # commentThreads.list 클라이언트
│   └── lm-studio.ts        # OpenAI-compatible chat completions 클라이언트
└── types/
    ├── youtube.ts
    ├── analysis.ts
    └── report.ts
```

## 핵심 타입
```ts
export type CommentLimit = 100 | 200 | 300;

export type NormalizedComment = {
  id: string;
  authorDisplayName: string;
  text: string;
  likeCount: number;
  publishedAt: string;
  updatedAt: string;
  sourceUrl: string;
};

export type SentimentLabel = "positive" | "neutral" | "negative";

export type CommentSentiment = {
  commentId: string;
  label: SentimentLabel;
  score: number;
  reasons: string[];
};

export type AnalysisStats = {
  requestedCount: CommentLimit;
  fetchedCount: number;
  analyzedCount: number;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  positiveRatio: number;
  neutralRatio: number;
  negativeRatio: number;
  averageLikeCount: number;
  confidenceLevel: "low" | "medium" | "high";
  warnings: string[];
};

export type InsightReport = {
  overallSummary: string;
  audienceMood: string;
  strengths: string[];
  improvements: string[];
  actionItems: string[];
  recurringThemes: string[];
  contentIdeas: string[];
  notableComments: string[];
  limitations: string[];
  evidence: ReportEvidence[];
};

export type ReportEvidence = {
  claim: string;
  commentIds: string[];
};

export type StoredReport = {
  id: string;
  videoId: string;
  sourceUrl: string;
  createdAt: string;
  requestedCount: CommentLimit;
  analyzedCount: number;
  stats: AnalysisStats;
  report: InsightReport;
  fallback: boolean;
  warningMessages: string[];
};
```

## 데이터 흐름
```
사용자 입력
→ parseYouTubeVideoId(url)
→ validateCommentLimit(limit)
→ fetchVideoComments(videoId, limit, signal)
→ normalize + dedupe + remove empty comments
→ analyzeSentiment(comments)
→ buildLmStudioPrompt(comments, stats, samples)
→ generateInsightReport() 또는 createFallbackReport()
→ attachEvidenceAndWarnings(report, comments, stats)
→ render ReportDashboard
→ saveRecentReport()
```

## 컴포넌트 책임
- `AnalyzerForm`
  - URL 입력값과 댓글 수 선택값을 관리한다.
  - 댓글 수는 100/200/300 segmented control로만 선택하게 한다.
  - 검증 실패 시 외부 API를 호출하지 않는다.
- `ConfigStatus`
  - YouTube API 키, LM Studio endpoint, 모델명 설정 상태를 표시한다.
  - YouTube API 키 누락은 분석 버튼 비활성화 사유로 연결한다.
  - LM Studio 누락은 fallback 가능 상태로 안내한다.
- `ProgressSteps`
  - 분석의 현재 단계를 보여준다.
  - 댓글 수집 단계에서는 현재 수집 댓글 수와 요청 댓글 수를 표시한다.
- `ReportDashboard`
  - 성공 리포트와 fallback 리포트를 같은 레이아웃으로 표시한다.
  - 요청 댓글 수와 실제 분석 댓글 수를 항상 표시한다.
  - 다음 액션 3개를 상단 우선순위 영역에 표시한다.
  - 신뢰도와 경고 메시지를 리포트 상단에 표시한다.
- `ErrorRecovery`
  - 오류별 다음 행동 버튼 또는 안내를 제공한다.
  - 입력값과 선택한 댓글 수를 유지한 채 재시도할 수 있게 한다.
- `RecentReports`
  - localStorage에서 최근 리포트를 읽어 보여준다.
  - localStorage 실패 시 조용히 비활성화한다.
- `CommentSamples`
  - 대표 댓글을 원문 그대로 표시하되 너무 긴 댓글은 UI에서 접어 보여준다.

## YouTube API 설계
- endpoint: `https://www.googleapis.com/youtube/v3/commentThreads`
- method: `GET`
- query:
  - `part=snippet`
  - `videoId`
  - `textFormat=plainText`
  - `maxResults=100`
  - `pageToken`은 두 번째 페이지부터 사용
  - `key=NEXT_PUBLIC_YOUTUBE_API_KEY`
- 페이지네이션:
  - limit 100: 최대 1회 호출
  - limit 200: 최대 2회 호출
  - limit 300: 최대 3회 호출
  - `nextPageToken`이 없으면 즉시 종료
  - API 응답이 limit보다 많아도 limit까지만 자른다.
- 부분 수집:
  - 페이지 중간 실패 시 20개 이상 수집되어 있으면 부분 분석을 계속할 수 있다.
  - 부분 분석 리포트에는 `warningMessages`에 일부 수집 상태를 기록한다.
  - 20개 미만이면 오류로 처리한다.
- 중복 제거:
  - comment thread `id` 기준으로 중복 제거한다.
- 제외:
  - `snippet.topLevelComment.snippet.textDisplay` 또는 `textOriginal`이 비어 있으면 제외한다.
  - MVP에서는 replies를 추가 호출하지 않는다.

## LM Studio API 설계
- base URL: `NEXT_PUBLIC_LM_STUDIO_BASE_URL || "http://localhost:1234/v1"`
- endpoint: `POST {baseUrl}/chat/completions`
- model: `NEXT_PUBLIC_LM_STUDIO_MODEL`
- timeout: 60초
- temperature: 0.3
- 응답 형식:
  - JSON 객체를 요구한다.
  - JSON 파싱 실패 시 fallback으로 전환한다.
- 프롬프트 입력:
  - 전체 통계
  - 감성별 대표 댓글
  - 좋아요 높은 댓글
  - 부정 댓글 샘플
  - 중립/질문형 댓글 샘플
  - 댓글 수가 많을 경우 모든 댓글을 보내지 않고 최대 샘플 수를 제한한다.
- UX 안전장치:
  - 모델 응답이 지연되면 진행 상태를 “로컬 모델 응답 대기 중”으로 표시한다.
  - timeout 이후에는 fallback으로 전환하고 재시도 버튼을 제공한다.
- 금지:
  - 댓글 작성자에 대한 개인정보 추론
  - 댓글에 없는 사실 단정
  - 공격적이거나 비난적인 코칭

## 상태 모델
```ts
type AnalysisState =
  | { status: "idle" }
  | { status: "validating" }
  | { status: "fetching-comments"; requestedCount: CommentLimit; fetchedCount: number }
  | { status: "normalizing"; fetchedCount: number }
  | { status: "analyzing-sentiment"; analyzedCount: number }
  | { status: "generating-report"; fallbackAvailable: boolean }
  | { status: "saving-report"; report: StoredReport }
  | { status: "completed"; report: StoredReport }
  | { status: "failed"; error: AppError; recoverable: boolean };
```
- 분석 중 새 요청이 시작되면 이전 요청은 `AbortController`로 취소한다.
- 취소가 불가능한 응답이 늦게 도착해도 현재 request id와 다르면 UI에 반영하지 않는다.
- 오류 상태에서도 이전 성공 리포트는 사용자가 볼 수 있게 유지한다.
- 모든 상태는 사용자에게 표시 가능한 progress label을 가져야 한다.
- 실패 상태는 가능한 복구 행동을 함께 가진다.

## 오류 타입
```ts
type AppErrorCode =
  | "INVALID_URL"
  | "MISSING_YOUTUBE_API_KEY"
  | "YOUTUBE_COMMENTS_DISABLED"
  | "YOUTUBE_FORBIDDEN"
  | "YOUTUBE_QUOTA_EXCEEDED"
  | "YOUTUBE_NOT_FOUND"
  | "YOUTUBE_BAD_REQUEST"
  | "YOUTUBE_NETWORK_ERROR"
  | "NO_COMMENTS"
  | "LM_STUDIO_NOT_CONFIGURED"
  | "LM_STUDIO_UNAVAILABLE"
  | "LM_STUDIO_TIMEOUT"
  | "LM_STUDIO_BAD_RESPONSE"
  | "STORAGE_UNAVAILABLE"
  | "PARTIAL_FETCH_USED"
  | "LOW_SAMPLE_SIZE";
```
- 사용자 메시지는 `lib/errors.ts`에서 중앙 관리한다.
- YouTube API의 `error.errors[].reason`을 우선 매핑한다.
- 알 수 없는 오류는 기술 세부사항을 접어서 보여주고 기본 해결 방법을 함께 표시한다.
- 오류 메시지는 문제, 이유, 다음 행동을 포함한다.

## UX 메시지 규칙
- 오류 메시지는 “실패했습니다”에서 끝나면 안 된다. 반드시 다음 행동을 포함한다.
- 기술 용어는 필요한 경우에만 작게 표시하고, 기본 문장은 사용자가 이해하는 말로 쓴다.
- fallback은 “AI 실패”보다 “기본 분석으로 먼저 보여드려요”처럼 덜 위협적으로 표현한다.
- confidence level:
  - `low`: 분석 댓글 20개 미만, 부분 수집, 대부분 짧은 댓글
  - `medium`: 분석 댓글 20~99개 또는 fallback
  - `high`: 분석 댓글 100개 이상이고 AI 리포트 성공
- `confidenceLevel`은 사용자의 판단을 돕는 보조 정보이며 점수처럼 과시하지 않는다.

## localStorage 설계
- key: `youtube-comment-insight:recent-reports`
- 값: `StoredReport[]`
- 최대 5개 저장
- 저장 전 JSON 직렬화 가능 여부를 확인한다.
- 저장 실패는 분석 실패로 취급하지 않는다.
- 동일성 기준: `videoId + requestedCount`
- 동일 리포트가 있으면 제거 후 최신 항목을 맨 앞에 삽입한다.

## 테스트 전략
- `youtube-url.ts`
  - 지원 URL 형식별 `videoId` 추출
  - 잘못된 URL 거부
  - query string과 shorts URL 처리
- `youtube.ts`
  - 100/200/300 페이지네이션 호출 수
  - `nextPageToken` 조기 종료
  - 댓글 수 부족 처리
  - 400/403/404/network 오류 매핑
- `sentiment.ts`
  - 긍정/부정/중립 분류
  - 혼합 신호의 중립 처리
  - 빈 댓글 제외
- `lm-studio.ts`
  - 정상 JSON 응답 파싱
  - timeout, fetch 실패, 모델명 누락, JSON 파싱 실패
- `report-storage.ts`
  - 최대 5개 유지
  - 같은 영상/댓글 수 재분석 시 최신화
  - localStorage unavailable 처리
- UI
  - 기본 댓글 수 100
  - 분석 중 상태
  - 진행 단계 label 표시
  - fallback 배너
  - 댓글 수 부족 안내
  - 오류별 복구 행동 표시
  - 모바일에서 URL 입력/댓글 수 선택/분석 버튼 줄바꿈
  - 최근 리포트 복원

## 보안과 개인정보
- YouTube API 키는 클라이언트에 노출된다. 반드시 referrer 제한을 전제로 한다.
- 댓글 데이터는 기본적으로 브라우저와 로컬 LM Studio로만 전달된다.
- 외부 분석 서버로 댓글을 전송하지 않는다.
- localStorage에는 최근 리포트와 댓글 샘플이 저장될 수 있으므로 공용 PC 사용자는 브라우저 데이터를 삭제해야 한다.
- MVP에서는 localStorage 암호화를 제공하지 않는다.

## 참고 문서
- [YouTube Data API commentThreads.list](https://developers.google.com/youtube/v3/docs/commentThreads/list)
- [YouTube Data API Errors](https://developers.google.com/youtube/v3/docs/errors)
- [LM Studio OpenAI Compatibility API](https://lmstudio.ai/docs/app/api/endpoints/openai/)
