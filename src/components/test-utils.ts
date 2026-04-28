import type { StoredReport } from "@/types/report";

export function makeStoredReport(overrides: Partial<StoredReport> = {}): StoredReport {
  const requestedCount = overrides.requestedCount ?? 100;
  const analyzedCount = overrides.analyzedCount ?? 100;

  return {
    id: "report-1",
    videoId: "dQw4w9WgXcQ",
    sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    createdAt: "2026-04-29T00:00:00.000Z",
    requestedCount,
    analyzedCount,
    stats: {
      requestedCount,
      fetchedCount: analyzedCount,
      analyzedCount,
      positiveCount: 48,
      neutralCount: 36,
      negativeCount: 16,
      positiveRatio: 0.48,
      neutralRatio: 0.36,
      negativeRatio: 0.16,
      averageLikeCount: 3,
      confidenceLevel: "medium",
      warnings: ["대댓글 전체는 포함하지 않았습니다."],
    },
    report: {
      overallSummary: "댓글 반응은 대체로 긍정적이며 다음 콘텐츠에 반영할 단서가 있습니다.",
      audienceMood: "차분하지만 호의적인 분위기",
      strengths: ["핵심 설명이 이해하기 쉽습니다.", "댓글 참여가 꾸준합니다.", "다음 편 기대가 보입니다."],
      improvements: ["인트로에서 결론을 더 빨리 보여주세요.", "반복 질문은 고정 댓글로 보완하세요.", "예시를 한 번 더 추가하세요."],
      actionItems: ["인트로에서 핵심 질문을 먼저 던지기", "반복 질문을 다음 영상 목차에 반영하기", "좋아요가 높은 댓글을 후속 소재로 옮기기"],
      recurringThemes: ["설명 방식", "다음 편 요청", "예시 부족"],
      contentIdeas: ["댓글 질문을 모은 후속 영상", "짧은 요약 버전", "실전 예시 중심 영상"],
      notableComments: ["설명이 쉬워서 다음 편도 기대합니다.", "예시가 더 있으면 좋겠어요."],
      limitations: ["규칙 기반 감성 분류는 문맥과 풍자를 완벽히 읽지 못합니다."],
      evidence: [{ claim: "설명 방식에 대한 긍정 반응", commentIds: ["c1"] }],
    },
    fallback: false,
    warningMessages: [],
    ...overrides,
  };
}
