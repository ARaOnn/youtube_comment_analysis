import type { NormalizedComment } from "@/types/youtube";

import {
  analyzeCommentSentiment,
  analyzeSentiment,
  calculateAnalysisStats,
} from "./sentiment";

function makeComment(
  id: string,
  text: string,
  overrides: Partial<NormalizedComment> = {},
): NormalizedComment {
  return {
    id,
    authorDisplayName: "viewer",
    text,
    likeCount: 0,
    publishedAt: "2026-04-29T00:00:00.000Z",
    updatedAt: "2026-04-29T00:00:00.000Z",
    sourceUrl: `https://www.youtube.com/watch?v=dQw4w9WgXcQ&lc=${id}`,
    ...overrides,
  };
}

describe("sentiment analysis", () => {
  it("classifies positive, negative, and neutral comments", () => {
    expect(analyzeCommentSentiment(makeComment("p1", "정말 유익하고 최고예요")).label).toBe(
      "positive",
    );
    expect(analyzeCommentSentiment(makeComment("n1", "소리가 별로고 너무 아쉬워요")).label).toBe(
      "negative",
    );
    expect(analyzeCommentSentiment(makeComment("z1", "다음 영상은 언제 올라오나요?")).label).toBe(
      "neutral",
    );
  });

  it("handles Korean and English keywords", () => {
    const korean = analyzeCommentSentiment(makeComment("ko", "설명이 명확해서 도움이 되었어요"));
    const english = analyzeCommentSentiment(makeComment("en", "Great explanation and helpful tips"));

    expect(korean.label).toBe("positive");
    expect(english.label).toBe("positive");
    expect(korean.reasons.length).toBeGreaterThan(0);
    expect(english.reasons.length).toBeGreaterThan(0);
  });

  it("uses emoji signals for emoji-first comments", () => {
    expect(analyzeCommentSentiment(makeComment("emoji-positive", "👏👏👍")).label).toBe(
      "positive",
    );
    expect(analyzeCommentSentiment(makeComment("emoji-negative", "👎😡")).label).toBe(
      "negative",
    );
  });

  it("keeps mixed signals neutral with a low score", () => {
    const result = analyzeCommentSentiment(
      makeComment("mixed", "좋은 내용인데 설명 속도는 아쉽고 confusing 했어요"),
    );

    expect(result.label).toBe("neutral");
    expect(result.score).toBeLessThanOrEqual(0.25);
    expect(result.reasons).toEqual(expect.arrayContaining(["긍정/부정 신호가 함께 감지됨"]));
  });

  it("calculates stats and marks fewer than 20 comments as low confidence", () => {
    const comments = [
      makeComment("p1", "좋아요", { likeCount: 4 }),
      makeComment("n1", "아쉬워요", { likeCount: 2 }),
      makeComment("z1", "질문 있습니다", { likeCount: 0 }),
    ];
    const sentiments = analyzeSentiment(comments);
    const stats = calculateAnalysisStats({
      requestedCount: 100,
      fetchedCount: comments.length,
      comments,
      sentiments,
      warningMessages: [],
      fallback: false,
    });

    expect(stats).toEqual(
      expect.objectContaining({
        requestedCount: 100,
        fetchedCount: 3,
        analyzedCount: 3,
        positiveCount: 1,
        neutralCount: 1,
        negativeCount: 1,
        averageLikeCount: 2,
        confidenceLevel: "low",
      }),
    );
    expect(stats.warnings).toContain("댓글 수가 20개 미만이라 경향 해석은 참고용입니다.");
  });
});
