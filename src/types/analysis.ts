import type { AppError } from "@/lib/errors";
import type { StoredReport } from "@/types/report";

export type CommentLimit = 100 | 200 | 300;

export type SentimentLabel = "positive" | "neutral" | "negative";

export type CommentSentiment = {
  commentId: string;
  label: SentimentLabel;
  score: number;
  reasons: string[];
};

export type ConfidenceLevel = "low" | "medium" | "high";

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
  confidenceLevel: ConfidenceLevel;
  warnings: string[];
};

export type AnalysisState =
  | { status: "idle" }
  | { status: "validating" }
  | {
      status: "fetching-comments";
      requestedCount: CommentLimit;
      fetchedCount: number;
    }
  | { status: "normalizing"; fetchedCount: number }
  | { status: "analyzing-sentiment"; analyzedCount: number }
  | { status: "generating-report"; fallbackAvailable: boolean }
  | { status: "saving-report"; report: StoredReport }
  | { status: "completed"; report: StoredReport }
  | { status: "failed"; error: AppError; recoverable: boolean };
