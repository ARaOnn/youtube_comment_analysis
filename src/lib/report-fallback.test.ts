import type { AnalysisStats, CommentSentiment } from "@/types/analysis";
import type { NormalizedComment } from "@/types/youtube";

import { createFallbackReport } from "./report-fallback";

const stats: AnalysisStats = {
  requestedCount: 100,
  fetchedCount: 12,
  analyzedCount: 12,
  positiveCount: 6,
  neutralCount: 4,
  negativeCount: 2,
  positiveRatio: 0.5,
  neutralRatio: 0.3333,
  negativeRatio: 0.1667,
  averageLikeCount: 2,
  confidenceLevel: "low",
  warnings: ["댓글 수가 20개 미만이라 경향 해석은 참고용입니다."],
};

const comments: NormalizedComment[] = [
  {
    id: "c1",
    authorDisplayName: "viewer",
    text: "정말 유익하고 다음 영상도 기대돼요",
    likeCount: 5,
    publishedAt: "2026-04-29T00:00:00.000Z",
    updatedAt: "2026-04-29T00:00:00.000Z",
    sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&lc=c1",
  },
];

const sentiments: CommentSentiment[] = [
  { commentId: "c1", label: "positive", score: 1, reasons: ["긍정 키워드"] },
];

describe("createFallbackReport", () => {
  it("provides at least three strengths, improvements, and action items", () => {
    const report = createFallbackReport({ comments, sentiments, stats, partialFetch: false });

    expect(report.strengths).toHaveLength(3);
    expect(report.improvements).toHaveLength(3);
    expect(report.actionItems).toHaveLength(3);
  });

  it("includes low sample, partial fetch, fallback, and top-level reply limitations", () => {
    const report = createFallbackReport({ comments, sentiments, stats, partialFetch: true });

    expect(report.limitations).toEqual(
      expect.arrayContaining([
        "AI 상세 분석 대신 규칙 기반 기본 분석으로 작성했습니다.",
        "댓글 수가 20개 미만이라 경향 해석은 참고용입니다.",
        "일부 댓글만 수집되어 전체 반응을 대표하지 못할 수 있습니다.",
        "대댓글 전체는 포함하지 않고 top-level 댓글만 분석했습니다.",
      ]),
    );
  });
});
