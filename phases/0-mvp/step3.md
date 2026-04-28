# Step 3: analysis-engine

## 읽어야 할 파일

먼저 아래 파일들을 읽어라:

- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`
- Step 1~2에서 생성된 타입, 유틸, 서비스 파일

## 작업

댓글 정규화 이후 리포트 생성을 위한 분석 엔진을 구현하라. UI는 구현하지 않는다.

구현할 것:

- `src/lib/sentiment.ts`
  - 한국어/영어 기본 긍정/부정 키워드와 이모지 신호 기반 분류
  - 결과 라벨: `positive`, `neutral`, `negative`
  - 혼합 신호 또는 약한 신호는 `neutral`
  - score와 reasons 제공
- `src/lib/report-fallback.ts`
  - LM Studio 실패 시 규칙 기반 fallback 리포트 생성
  - 잘한 점 3개, 개선점 3개, 다음 액션 3개 제공
  - 댓글 수 부족/부분 수집/fallback/대댓글 제외 한계 포함
- `src/lib/report-prompt.ts`
  - LM Studio에 보낼 프롬프트 생성
  - 전체 댓글을 무제한 전송하지 말고 통계, 좋아요 높은 댓글, 감성별 샘플 중심으로 구성
  - 댓글에 없는 사실을 추정하지 말라는 지시 포함
- 분석 통계 계산 유틸
  - 요청/수집/분석 댓글 수
  - 긍정/중립/부정 개수와 비율
  - 평균 좋아요 수
  - confidence level: low/medium/high
  - warning messages

테스트를 먼저 작성하고 구현하라.

## Acceptance Criteria

```bash
npm run lint
npm run build
npm run test
```

테스트에 반드시 포함할 것:

- 긍정/부정/중립 댓글 분류
- 한국어와 영어 키워드 처리
- 이모지 중심 댓글 처리
- 혼합 신호는 중립 또는 낮은 score 처리
- 댓글 20개 미만 confidence low
- fallback 리포트가 최소 3개 액션을 제공
- 프롬프트가 개인정보 추론/없는 사실 단정을 금지
- 프롬프트가 전체 댓글 무제한 전송을 하지 않음

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 분석 엔진이 UI와 네트워크에 의존하지 않는지 확인한다.
3. `phases/0-mvp/index.json`의 step 3을 업데이트한다.

## 금지사항

- AI 결과를 절대적인 판단처럼 표현하지 마라.
- 악성 댓글을 전체 여론처럼 과대대표하지 마라.
- 댓글 작성자 개인정보를 추론하거나 강조하지 마라.
