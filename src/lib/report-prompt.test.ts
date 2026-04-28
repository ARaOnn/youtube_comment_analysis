import type { AnalysisStats, CommentSentiment } from "@/types/analysis";
import type { NormalizedComment } from "@/types/youtube";

import { buildReportPrompt } from "./report-prompt";

function makeComment(index: number): NormalizedComment {
  return {
    id: `comment-${index}`,
    authorDisplayName: `viewer-${index}`,
    text: `댓글 ${index} 내용입니다. 이 문장은 전체 댓글 무제한 전송 방지 테스트용입니다.`,
    likeCount: index,
    publishedAt: "2026-04-29T00:00:00.000Z",
    updatedAt: "2026-04-29T00:00:00.000Z",
    sourceUrl: `https://www.youtube.com/watch?v=dQw4w9WgXcQ&lc=comment-${index}`,
  };
}

const stats: AnalysisStats = {
  requestedCount: 300,
  fetchedCount: 50,
  analyzedCount: 50,
  positiveCount: 20,
  neutralCount: 20,
  negativeCount: 10,
  positiveRatio: 0.4,
  neutralRatio: 0.4,
  negativeRatio: 0.2,
  averageLikeCount: 4,
  confidenceLevel: "medium",
  warnings: [],
};

const sentiments: CommentSentiment[] = Array.from({ length: 50 }, (_, index) => ({
  commentId: `comment-${index}`,
  label: index % 3 === 0 ? "positive" : index % 3 === 1 ? "neutral" : "negative",
  score: index % 3 === 1 ? 0 : 0.7,
  reasons: ["테스트 신호"],
}));

describe("buildReportPrompt", () => {
  it("forbids privacy inference and unsupported claims", () => {
    const prompt = buildReportPrompt({
      comments: Array.from({ length: 10 }, (_, index) => makeComment(index)),
      sentiments,
      stats,
    });

    expect(prompt).toContain("댓글 작성자의 개인정보를 추론하지 마세요");
    expect(prompt).toContain("댓글에 없는 사실을 단정하지 마세요");
  });

  it("limits comment samples instead of sending every comment", () => {
    const prompt = buildReportPrompt({
      comments: Array.from({ length: 50 }, (_, index) => makeComment(index)),
      sentiments,
      stats,
      maxSamplesPerGroup: 3,
    });

    expect(prompt).toContain("선별 댓글 샘플");
    expect(prompt).toContain("comment-49");
    expect(prompt).not.toContain("comment-20");
    expect(prompt.length).toBeLessThan(9_000);
  });
});
