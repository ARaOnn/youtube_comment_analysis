import type {
  AnalysisStats,
  CommentLimit,
  CommentSentiment,
  SentimentLabel,
} from "@/types/analysis";
import type { NormalizedComment } from "@/types/youtube";

const POSITIVE_KEYWORDS = [
  "좋",
  "최고",
  "유익",
  "도움",
  "깔끔",
  "재밌",
  "감사",
  "기대",
  "공감",
  "완벽",
  "추천",
  "great",
  "good",
  "helpful",
  "useful",
  "love",
  "awesome",
  "excellent",
  "perfect",
  "thanks",
  "clear",
];

const NEGATIVE_KEYWORDS = [
  "아쉽",
  "아쉬",
  "별로",
  "싫",
  "불편",
  "지루",
  "실망",
  "문제",
  "화나",
  "최악",
  "틀렸",
  "헷갈",
  "bad",
  "boring",
  "confusing",
  "wrong",
  "disappoint",
  "hate",
  "poor",
  "terrible",
  "issue",
];

const POSITIVE_EMOJI = ["👍", "🔥", "❤️", "❤", "😍", "😊", "👏", "🙌", "✨", "😄"];
const NEGATIVE_EMOJI = ["👎", "😡", "😠", "🤬", "😞", "😢", "💢"];

type KeywordMatch = {
  count: number;
  matches: string[];
};

export function analyzeSentiment(comments: NormalizedComment[]): CommentSentiment[] {
  return comments
    .filter((comment) => comment.text.trim().length > 0)
    .map((comment) => analyzeCommentSentiment(comment));
}

export function analyzeCommentSentiment(comment: NormalizedComment): CommentSentiment {
  const text = comment.text.toLowerCase();
  const positive = countSignals(text, POSITIVE_KEYWORDS, POSITIVE_EMOJI);
  const negative = countSignals(text, NEGATIVE_KEYWORDS, NEGATIVE_EMOJI);
  const reasons: string[] = [];

  if (positive.count > 0) {
    reasons.push(`긍정 신호: ${positive.matches.join(", ")}`);
  }

  if (negative.count > 0) {
    reasons.push(`부정 신호: ${negative.matches.join(", ")}`);
  }

  if (positive.count > 0 && negative.count > 0) {
    return {
      commentId: comment.id,
      label: "neutral",
      score: 0.2,
      reasons: [...reasons, "긍정/부정 신호가 함께 감지됨"],
    };
  }

  if (positive.count === 0 && negative.count === 0) {
    return {
      commentId: comment.id,
      label: "neutral",
      score: 0,
      reasons: ["뚜렷한 감성 신호가 약함"],
    };
  }

  const label: SentimentLabel = positive.count > negative.count ? "positive" : "negative";
  const signalCount = Math.max(positive.count, negative.count);

  return {
    commentId: comment.id,
    label,
    score: Math.min(1, 0.45 + signalCount * 0.2),
    reasons,
  };
}

export function calculateAnalysisStats({
  requestedCount,
  fetchedCount,
  comments,
  sentiments,
  warningMessages = [],
  fallback = false,
}: {
  requestedCount: CommentLimit;
  fetchedCount: number;
  comments: NormalizedComment[];
  sentiments: CommentSentiment[];
  warningMessages?: string[];
  fallback?: boolean;
}): AnalysisStats {
  const analyzedCount = sentiments.length;
  const positiveCount = countByLabel(sentiments, "positive");
  const neutralCount = countByLabel(sentiments, "neutral");
  const negativeCount = countByLabel(sentiments, "negative");
  const warnings = [...warningMessages];

  if (analyzedCount < 20) {
    warnings.push("댓글 수가 20개 미만이라 경향 해석은 참고용입니다.");
  }

  if (fetchedCount < requestedCount) {
    warnings.push(`요청 ${requestedCount}개 중 ${fetchedCount}개만 수집되어 가능한 범위에서 분석했습니다.`);
  }

  if (fallback) {
    warnings.push("AI 상세 분석 대신 규칙 기반 기본 분석으로 먼저 보여드립니다.");
  }

  return {
    requestedCount,
    fetchedCount,
    analyzedCount,
    positiveCount,
    neutralCount,
    negativeCount,
    positiveRatio: ratio(positiveCount, analyzedCount),
    neutralRatio: ratio(neutralCount, analyzedCount),
    negativeRatio: ratio(negativeCount, analyzedCount),
    averageLikeCount: averageLikeCount(comments),
    confidenceLevel: getConfidenceLevel(analyzedCount, warnings, fallback),
    warnings: dedupe(warnings),
  };
}

function countSignals(text: string, keywords: string[], emojis: string[]): KeywordMatch {
  const matches = [
    ...keywords.filter((keyword) => text.includes(keyword.toLowerCase())),
    ...emojis.filter((emoji) => text.includes(emoji)),
  ];

  return {
    count: matches.length,
    matches,
  };
}

function countByLabel(sentiments: CommentSentiment[], label: SentimentLabel): number {
  return sentiments.filter((sentiment) => sentiment.label === label).length;
}

function ratio(count: number, total: number): number {
  if (total === 0) {
    return 0;
  }

  return Number((count / total).toFixed(4));
}

function averageLikeCount(comments: NormalizedComment[]): number {
  if (comments.length === 0) {
    return 0;
  }

  const total = comments.reduce((sum, comment) => sum + comment.likeCount, 0);
  return Number((total / comments.length).toFixed(2));
}

function getConfidenceLevel(
  analyzedCount: number,
  warnings: string[],
  fallback: boolean,
): AnalysisStats["confidenceLevel"] {
  if (
    analyzedCount < 20 ||
    warnings.some((warning) => warning.includes("일부 댓글") || warning.includes("20개 미만"))
  ) {
    return "low";
  }

  if (fallback || analyzedCount < 100) {
    return "medium";
  }

  return "high";
}

function dedupe(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}
