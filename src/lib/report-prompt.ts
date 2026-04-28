import type { AnalysisStats, CommentSentiment, SentimentLabel } from "@/types/analysis";
import type { NormalizedComment } from "@/types/youtube";

type PromptCommentSample = {
  id: string;
  text: string;
  likeCount: number;
  sentiment: SentimentLabel;
};

export function buildReportPrompt({
  comments,
  sentiments,
  stats,
  maxSamplesPerGroup = 5,
}: {
  comments: NormalizedComment[];
  sentiments: CommentSentiment[];
  stats: AnalysisStats;
  maxSamplesPerGroup?: number;
}): string {
  const samples = selectPromptSamples(comments, sentiments, maxSamplesPerGroup);

  return [
    "YouTube 댓글 분석 리포트를 한국어 크리에이터 코치톤으로 작성하세요.",
    "각 배열은 최대 3개 항목, 각 항목은 80자 이내로 작성하세요.",
    "overallSummary와 audienceMood는 각각 180자 이내로 작성하세요.",
    "",
    "반드시 지킬 규칙:",
    "- 댓글 작성자의 개인정보를 추론하지 마세요.",
    "- 댓글에 없는 사실을 단정하지 마세요.",
    "- 채널 규모, 수익, 시청자 인구통계는 댓글에 명시되지 않으면 언급하지 마세요.",
    "- 악성 댓글이나 강한 표현 몇 개를 전체 여론처럼 과대대표하지 마세요.",
    "- 결과는 단정적 판단이 아니라 댓글 표본 기반의 개선 참고로 표현하세요.",
    "- 응답은 설명, markdown, 코드펜스 없이 JSON 객체만 반환하세요.",
    "",
    "JSON schema:",
    JSON.stringify(
      {
        overallSummary: "string",
        audienceMood: "string",
        strengths: ["string", "string", "string"],
        improvements: ["string", "string", "string"],
        actionItems: ["string", "string", "string"],
        recurringThemes: ["string"],
        contentIdeas: ["string"],
        notableComments: ["string"],
        limitations: ["string"],
        evidence: [{ claim: "string", commentIds: ["string"] }],
      },
      null,
      2,
    ),
    "",
    "분석 통계:",
    JSON.stringify(stats, null, 2),
    "",
    "선별 댓글 샘플:",
    JSON.stringify(samples, null, 2),
    "",
    "작성 우선순위:",
    "1. 전체 분위기 한 줄 요약",
    "2. 다음 영상에서 바로 할 일 3개",
    "3. 잘하고 있는 점 3개",
    "4. 개선해야 할 점 3개",
    "5. 감성 비율과 근거 댓글",
  ].join("\n");
}

export function selectPromptSamples(
  comments: NormalizedComment[],
  sentiments: CommentSentiment[],
  maxSamplesPerGroup = 5,
): PromptCommentSample[] {
  const commentById = new Map(comments.map((comment) => [comment.id, comment]));
  const sentimentById = new Map(sentiments.map((sentiment) => [sentiment.commentId, sentiment]));
  const selected = new Map<string, PromptCommentSample>();

  const add = (comment: NormalizedComment) => {
    const sentiment = sentimentById.get(comment.id)?.label ?? "neutral";
    selected.set(comment.id, {
      id: comment.id,
      text: truncate(comment.text, 500),
      likeCount: comment.likeCount,
      sentiment,
    });
  };

  [...comments]
    .sort((a, b) => b.likeCount - a.likeCount)
    .slice(0, maxSamplesPerGroup)
    .forEach(add);

  (["positive", "neutral", "negative"] as const).forEach((label) => {
    sentiments
      .filter((sentiment) => sentiment.label === label)
      .map((sentiment) => commentById.get(sentiment.commentId))
      .filter((comment): comment is NormalizedComment => Boolean(comment))
      .slice(0, maxSamplesPerGroup)
      .forEach(add);
  });

  return Array.from(selected.values());
}

function truncate(value: string, maxLength: number): string {
  const trimmed = value.trim();

  if (trimmed.length <= maxLength) {
    return trimmed;
  }

  return `${trimmed.slice(0, maxLength - 1)}…`;
}
