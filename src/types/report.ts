import type { AnalysisStats, CommentLimit } from "@/types/analysis";

export type ReportEvidence = {
  claim: string;
  commentIds: string[];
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
