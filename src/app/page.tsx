"use client";

import type { AnalysisState } from "@/types/analysis";
import type { StoredReport } from "@/types/report";
import React, { useState } from "react";

import { AnalyzerForm } from "../components/AnalyzerForm";
import { ConfigStatus } from "../components/ConfigStatus";
import { ProgressSteps } from "../components/ProgressSteps";
import { RecentReports } from "../components/RecentReports";
import { ReportDashboard } from "../components/ReportDashboard";

export default function Home() {
  const [analysisState, setAnalysisState] = useState<AnalysisState>({ status: "idle" });
  const [selectedReport, setSelectedReport] = useState<StoredReport | null>(null);
  const [recentReports, setRecentReports] = useState<StoredReport[]>([]);

  const youtubeApiKeyReady = Boolean(process.env.NEXT_PUBLIC_YOUTUBE_API_KEY);
  const lmStudioBaseUrl =
    process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL || "http://localhost:1234/v1";
  const lmStudioModel = process.env.NEXT_PUBLIC_LM_STUDIO_MODEL;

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
            isAnalyzing={analysisState.status !== "idle" && analysisState.status !== "completed"}
            onAnalyze={({ limit }) => {
              setAnalysisState({
                status: "fetching-comments",
                requestedCount: limit,
                fetchedCount: 0,
              });
            }}
          />
        </section>

        <ProgressSteps state={analysisState} />

        {selectedReport ? (
          <ReportDashboard report={selectedReport} />
        ) : (
          <section
            aria-labelledby="empty-report-title"
            className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5"
          >
            <h2 id="empty-report-title" className="text-base font-semibold text-zinc-100">
              아직 분석한 리포트가 없습니다.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300">
              YouTube URL과 댓글 수를 선택하면 댓글 수집, 기초 감성 분류, 리포트 생성
              단계를 이곳에서 이어서 보여줍니다.
            </p>
          </section>
        )}

        <RecentReports
          reports={recentReports}
          onRestore={(report) => {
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
