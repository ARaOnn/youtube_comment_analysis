"use client";

import type { AnalysisState, CommentLimit } from "@/types/analysis";
import type { InsightReport, StoredReport } from "@/types/report";
import type { NormalizedComment } from "@/types/youtube";
import React, { useEffect, useRef, useState } from "react";

import { AnalyzerForm } from "../components/AnalyzerForm";
import { ConfigStatus } from "../components/ConfigStatus";
import { ErrorRecovery } from "../components/ErrorRecovery";
import { ProgressSteps } from "../components/ProgressSteps";
import { RecentReports } from "../components/RecentReports";
import { ReportDashboard } from "../components/ReportDashboard";
import { createAppError, type AppError } from "../lib/errors";
import { createFallbackReport } from "../lib/report-fallback";
import { buildReportPrompt } from "../lib/report-prompt";
import { loadRecentReports, saveRecentReport } from "../lib/report-storage";
import { analyzeSentiment, calculateAnalysisStats } from "../lib/sentiment";
import { parseYouTubeVideoId } from "../lib/youtube-url";
import { generateInsightReport } from "../services/lm-studio";
import { fetchVideoComments } from "../services/youtube";

type AnalyzeInput = {
  url: string;
  limit: CommentLimit;
};

const DEFAULT_LM_STUDIO_BASE_URL = "http://localhost:1234/v1";

export default function Home() {
  const [analysisState, setAnalysisState] = useState<AnalysisState>({ status: "idle" });
  const [selectedReport, setSelectedReport] = useState<StoredReport | null>(null);
  const [recentReports, setRecentReports] = useState<StoredReport[]>([]);
  const lastInputRef = useRef<AnalyzeInput | null>(null);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const youtubeApiKeyReady = Boolean(process.env.NEXT_PUBLIC_YOUTUBE_API_KEY?.trim());
  const lmStudioBaseUrl =
    process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL?.trim() || DEFAULT_LM_STUDIO_BASE_URL;
  const lmStudioModel = process.env.NEXT_PUBLIC_LM_STUDIO_MODEL?.trim();
  const isAnalyzing = isActiveAnalysisState(analysisState);

  useEffect(() => {
    const loaded = loadRecentReports();
    if (loaded.ok) {
      setRecentReports(loaded.reports);
    }
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleAnalyze = async (input: AnalyzeInput) => {
    lastInputRef.current = input;
    abortControllerRef.current?.abort();

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const isCurrentRequest = () =>
      requestIdRef.current === requestId && !abortController.signal.aborted;

    setAnalysisState({ status: "validating" });

    const parsed = parseYouTubeVideoId(input.url);
    if (!parsed.ok) {
      if (isCurrentRequest()) {
        setAnalysisState({
          status: "failed",
          error: createAppError("INVALID_URL", parsed.reason),
          recoverable: true,
        });
      }
      return;
    }

    if (!youtubeApiKeyReady) {
      if (isCurrentRequest()) {
        setAnalysisState({
          status: "failed",
          error: createAppError("MISSING_YOUTUBE_API_KEY"),
          recoverable: true,
        });
      }
      return;
    }

    try {
      setAnalysisState({
        status: "fetching-comments",
        requestedCount: input.limit,
        fetchedCount: 0,
      });

      const fetchResult = await fetchVideoComments(
        parsed.videoId,
        input.limit,
        abortController.signal,
        (fetchedCount) => {
          if (isCurrentRequest()) {
            setAnalysisState({
              status: "fetching-comments",
              requestedCount: input.limit,
              fetchedCount,
            });
          }
        },
      );
      if (!isCurrentRequest()) {
        return;
      }

      setAnalysisState({ status: "normalizing", fetchedCount: fetchResult.fetchedCount });
      const comments = fetchResult.comments;

      setAnalysisState({ status: "analyzing-sentiment", analyzedCount: comments.length });
      const sentiments = analyzeSentiment(comments);
      const collectionWarnings = fetchResult.warnings.map((warning) => warning.message.problem);
      const baseStats = calculateAnalysisStats({
        requestedCount: input.limit,
        fetchedCount: fetchResult.fetchedCount,
        comments,
        sentiments,
        warningMessages: collectionWarnings,
      });

      setAnalysisState({ status: "generating-report", fallbackAvailable: true });

      const generated = await generateReportWithFallback({
        comments,
        sentiments,
        stats: baseStats,
        collectionWarnings,
        partialFetch: fetchResult.warnings.length > 0,
        signal: abortController.signal,
      });
      if (!isCurrentRequest()) {
        return;
      }

      const report = createStoredReport({
        videoId: parsed.videoId,
        sourceUrl: input.url,
        requestedCount: input.limit,
        stats: generated.stats,
        report: generated.report,
        fallback: generated.fallback,
        warningMessages: generated.warningMessages,
      });

      setAnalysisState({ status: "saving-report", report });
      const saveResult = saveRecentReport(report);
      const finalReport = saveResult.ok
        ? report
        : {
            ...report,
            warningMessages: [...report.warningMessages, saveResult.message.problem],
          };

      if (!isCurrentRequest()) {
        return;
      }

      setSelectedReport(finalReport);
      if (saveResult.ok) {
        setRecentReports(saveResult.reports);
      }
      setAnalysisState({ status: "completed", report: finalReport });
    } catch (error) {
      if (!isCurrentRequest() || abortController.signal.aborted) {
        return;
      }

      setAnalysisState({
        status: "failed",
        error: toAppError(error),
        recoverable: true,
      });
    }
  };

  const handleRetry = () => {
    if (lastInputRef.current) {
      void handleAnalyze(lastInputRef.current);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0d10] px-4 py-6 text-zinc-50 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold text-zinc-50">
            YouTube Comment Insight
          </h1>
          <p className="text-sm leading-relaxed text-zinc-300">
            YouTube URL을 넣으면 댓글 반응과 개선 액션을 한국어로 정리합니다.
          </p>
        </header>

        <section
          aria-labelledby="analysis-form-title"
          className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5"
        >
          <div className="mb-4 flex flex-col gap-2">
            <h2 id="analysis-form-title" className="text-base font-semibold text-zinc-100">
              분석 준비
            </h2>
            <ConfigStatus
              youtubeApiKeyReady={youtubeApiKeyReady}
              lmStudioBaseUrl={lmStudioBaseUrl}
              lmStudioModel={lmStudioModel}
            />
          </div>

          <AnalyzerForm
            youtubeApiKeyReady={youtubeApiKeyReady}
            isAnalyzing={isAnalyzing}
            onAnalyze={(input) => {
              void handleAnalyze(input);
            }}
          />
        </section>

        <ProgressSteps state={analysisState} />

        {analysisState.status === "failed" ? (
          <ErrorRecovery
            error={analysisState.error}
            onRetry={lastInputRef.current ? handleRetry : undefined}
            onEditUrl={() => {
              document.getElementById("youtube-url")?.focus();
            }}
            onCheckSettings={() => {
              document.getElementById("analysis-form-title")?.scrollIntoView({ block: "start" });
            }}
          />
        ) : null}

        {selectedReport ? (
          <ReportDashboard report={selectedReport} />
        ) : (
          <section
            aria-labelledby="empty-report-title"
            className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5"
          >
            <h2 id="empty-report-title" className="text-base font-semibold text-zinc-100">
              아직 분석 리포트가 없습니다.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300">
              YouTube URL과 댓글 수를 선택하면 댓글 수집, 기초 감성 분류, 리포트 생성
              단계를 한 화면에서 이어서 보여줍니다.
            </p>
          </section>
        )}

        <RecentReports
          reports={recentReports}
          onRestore={(report) => {
            abortControllerRef.current?.abort();
            requestIdRef.current += 1;
            setSelectedReport(report);
            setRecentReports((reports) => [
              report,
              ...reports.filter((item) => item.id !== report.id),
            ]);
            setAnalysisState({ status: "completed", report });
          }}
        />
      </div>
    </main>
  );
}

async function generateReportWithFallback({
  comments,
  sentiments,
  stats,
  collectionWarnings,
  partialFetch,
  signal,
}: {
  comments: NormalizedComment[];
  sentiments: ReturnType<typeof analyzeSentiment>;
  stats: ReturnType<typeof calculateAnalysisStats>;
  collectionWarnings: string[];
  partialFetch: boolean;
  signal: AbortSignal;
}): Promise<{
  report: InsightReport;
  stats: ReturnType<typeof calculateAnalysisStats>;
  fallback: boolean;
  warningMessages: string[];
}> {
  try {
    const prompt = buildReportPrompt({ comments, sentiments, stats });
    const aiReport = await generateInsightReport(prompt, signal);
    return {
      report: withDefaultLimitations(aiReport, stats),
      stats,
      fallback: false,
      warningMessages: collectionWarnings,
    };
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }

    const appError = toAppError(error);
    const fallbackStats = calculateAnalysisStats({
      requestedCount: stats.requestedCount,
      fetchedCount: stats.fetchedCount,
      comments,
      sentiments,
      warningMessages: collectionWarnings,
      fallback: true,
    });

    return {
      report: createFallbackReport({
        comments,
        sentiments,
        stats: fallbackStats,
        partialFetch,
      }),
      stats: fallbackStats,
      fallback: true,
      warningMessages: [...collectionWarnings, appError.message.problem],
    };
  }
}

function createStoredReport({
  videoId,
  sourceUrl,
  requestedCount,
  stats,
  report,
  fallback,
  warningMessages,
}: {
  videoId: string;
  sourceUrl: string;
  requestedCount: CommentLimit;
  stats: ReturnType<typeof calculateAnalysisStats>;
  report: InsightReport;
  fallback: boolean;
  warningMessages: string[];
}): StoredReport {
  const createdAt = new Date().toISOString();

  return {
    id: `${videoId}-${requestedCount}-${createdAt}`,
    videoId,
    sourceUrl,
    createdAt,
    requestedCount,
    analyzedCount: stats.analyzedCount,
    stats,
    report: withDefaultLimitations(report, stats),
    fallback,
    warningMessages: Array.from(new Set(warningMessages)),
  };
}

function withDefaultLimitations(
  report: InsightReport,
  stats: ReturnType<typeof calculateAnalysisStats>,
): InsightReport {
  return {
    ...report,
    actionItems: ensureAtLeastThree(report.actionItems, [
      "다음 영상 인트로에서 댓글의 핵심 질문을 먼저 다루기",
      "반복된 긍정 표현을 제목과 썸네일 문구 후보로 옮기기",
      "아쉬움 댓글에서 반복된 지점을 다음 영상 초반에 보완하기",
    ]),
    strengths: ensureAtLeastThree(report.strengths, [
      "시청자가 반응한 강점을 다음 영상에서도 유지하세요.",
      "좋아요가 높은 댓글을 콘텐츠 기획 단서로 활용하세요.",
      "긍정 반응이 나온 표현을 인트로에 다시 배치해 보세요.",
    ]),
    improvements: ensureAtLeastThree(report.improvements, [
      "반복 질문은 영상 안에서 더 빠르게 답하세요.",
      "부정 반응은 강도보다 반복 여부를 기준으로 확인하세요.",
      "짧은 댓글 위주일 때는 감성 비율을 참고용으로만 보세요.",
    ]),
    limitations: Array.from(
      new Set([
        ...report.limitations,
        "대댓글 전체는 포함하지 않고 top-level 댓글만 분석했습니다.",
        ...(stats.analyzedCount < 20
          ? ["댓글 수가 20개 미만이라 경향 해석은 참고용입니다."]
          : []),
        ...stats.warnings,
      ]),
    ),
  };
}

function ensureAtLeastThree(items: string[], fallbackItems: string[]): string[] {
  return Array.from(new Set([...items, ...fallbackItems])).slice(0, Math.max(3, items.length));
}

function isActiveAnalysisState(state: AnalysisState): boolean {
  return (
    state.status !== "idle" &&
    state.status !== "completed" &&
    state.status !== "failed"
  );
}

function toAppError(error: unknown): AppError {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string" &&
    "message" in error
  ) {
    return error as AppError;
  }

  return createAppError("YOUTUBE_NETWORK_ERROR", error instanceof Error ? error.message : String(error));
}
