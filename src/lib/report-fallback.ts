import type { AnalysisStats, CommentSentiment } from "@/types/analysis";
import type { InsightReport } from "@/types/report";
import type { NormalizedComment } from "@/types/youtube";

export function createFallbackReport({
  comments,
  sentiments,
  stats,
  partialFetch = false,
}: {
  comments: NormalizedComment[];
  sentiments: CommentSentiment[];
  stats: AnalysisStats;
  partialFetch?: boolean;
}): InsightReport {
  const topComments = getTopComments(comments, 3);
  const positiveRatio = toPercent(stats.positiveRatio);
  const negativeRatio = toPercent(stats.negativeRatio);

  return {
    overallSummary: `기본 분석 기준으로 긍정 ${positiveRatio}, 부정 ${negativeRatio} 반응이 확인됩니다. 단정하기보다 다음 콘텐츠 점검에 참고할 신호로 보세요.`,
    audienceMood: buildAudienceMood(stats),
    strengths: [
      "반응이 좋은 표현과 주제를 다음 영상에서도 반복할 만합니다.",
      "좋아요가 높은 댓글을 보면 시청자가 가치 있게 본 지점을 먼저 확인할 수 있습니다.",
      "긍정 댓글은 제목, 인트로, 썸네일에서 더 키울 수 있는 강점 후보입니다.",
    ],
    improvements: [
      "부정 또는 아쉬움 댓글은 전체 여론으로 확대하지 말고 반복되는 표현만 따로 확인하세요.",
      "질문형 또는 중립 댓글이 많다면 영상 안에서 다음 단계와 핵심 결론을 더 빨리 제시하세요.",
      "짧은 반응 위주의 댓글은 맥락이 부족하므로 감성 비율보다 대표 댓글 원문을 함께 보세요.",
    ],
    actionItems: [
      "좋아요가 높은 댓글의 표현을 다음 영상 제목이나 인트로 질문에 반영하기",
      "부정 댓글에서 반복되는 불편 지점을 하나만 골라 다음 영상 초반에 먼저 해소하기",
      "댓글에서 다시 묻는 주제를 모아 후속 영상의 체크리스트로 만들기",
    ],
    recurringThemes: buildThemes(stats),
    contentIdeas: [
      "댓글 질문을 모아 짧은 Q&A 형식의 후속 영상 만들기",
      "좋은 반응을 얻은 구간을 기준으로 같은 포맷의 심화편 기획하기",
      "아쉬움이 나온 부분을 보완한 before/after 설명형 콘텐츠 만들기",
    ],
    notableComments: topComments.map((comment) => comment.text),
    limitations: buildLimitations(stats, partialFetch),
    evidence: buildEvidence(topComments, sentiments),
  };
}

function buildAudienceMood(stats: AnalysisStats): string {
  if (stats.positiveCount > stats.negativeCount && stats.positiveCount >= stats.neutralCount) {
    return "긍정 신호가 더 많이 보이지만, 규칙 기반 기초 분류이므로 대표 댓글과 함께 해석하세요.";
  }

  if (stats.negativeCount > stats.positiveCount && stats.negativeCount >= stats.neutralCount) {
    return "아쉬움 신호가 비교적 많습니다. 강한 표현 몇 개보다 반복되는 불편을 중심으로 보세요.";
  }

  return "중립 또는 질문형 반응이 많습니다. 시청자가 더 알고 싶어 하는 지점을 찾는 데 집중하세요.";
}

function buildThemes(stats: AnalysisStats): string[] {
  return [
    `긍정 기초 분류 ${stats.positiveCount}개`,
    `중립 기초 분류 ${stats.neutralCount}개`,
    `부정 기초 분류 ${stats.negativeCount}개`,
  ];
}

function buildLimitations(stats: AnalysisStats, partialFetch: boolean): string[] {
  const limitations = [
    "AI 상세 분석 대신 규칙 기반 기본 분석으로 작성했습니다.",
    "대댓글 전체는 포함하지 않고 top-level 댓글만 분석했습니다.",
  ];

  if (stats.analyzedCount < 20) {
    limitations.push("댓글 수가 20개 미만이라 경향 해석은 참고용입니다.");
  }

  if (partialFetch || stats.fetchedCount < stats.requestedCount) {
    limitations.push("일부 댓글만 수집되어 전체 반응을 대표하지 못할 수 있습니다.");
  }

  limitations.push(...stats.warnings);

  return Array.from(new Set(limitations));
}

function buildEvidence(
  comments: NormalizedComment[],
  sentiments: CommentSentiment[],
): InsightReport["evidence"] {
  const sentimentById = new Map(sentiments.map((sentiment) => [sentiment.commentId, sentiment]));

  return comments.map((comment) => ({
    claim: `${sentimentById.get(comment.id)?.label ?? "neutral"} 대표 댓글`,
    commentIds: [comment.id],
  }));
}

function getTopComments(comments: NormalizedComment[], count: number): NormalizedComment[] {
  return [...comments].sort((a, b) => b.likeCount - a.likeCount).slice(0, count);
}

function toPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}
