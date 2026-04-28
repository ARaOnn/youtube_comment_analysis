import type { AnalysisStats } from "@/types/analysis";
import type { StoredReport } from "@/types/report";
import { AlertTriangle } from "lucide-react";
import React from "react";

type ReportDashboardProps = {
  report: StoredReport;
};

const SENTIMENTS = [
  { key: "positive", label: "긍정", color: "#22c55e" },
  { key: "neutral", label: "중립", color: "#71717a" },
  { key: "negative", label: "부정", color: "#ef4444" },
] as const;

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function getSentimentCount(stats: AnalysisStats, key: (typeof SENTIMENTS)[number]["key"]) {
  if (key === "positive") {
    return stats.positiveCount;
  }
  if (key === "neutral") {
    return stats.neutralCount;
  }
  return stats.negativeCount;
}

function getSentimentRatio(stats: AnalysisStats, key: (typeof SENTIMENTS)[number]["key"]) {
  if (key === "positive") {
    return stats.positiveRatio;
  }
  if (key === "neutral") {
    return stats.neutralRatio;
  }
  return stats.negativeRatio;
}

function ListSection({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5">
      <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-300">
        {items.slice(0, 4).map((item) => (
          <li key={item} className="break-words">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
      <ul className="mt-2 space-y-2 text-sm leading-relaxed text-zinc-300">
        {items.slice(0, 5).map((item) => (
          <li key={item} className="break-words">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReportDashboard({ report }: ReportDashboardProps) {
  const warnings = Array.from(new Set([...report.warningMessages, ...report.stats.warnings]));

  return (
    <div className="space-y-4">
      {report.fallback ? (
        <div className="rounded-lg border border-[#f59e0b]/50 bg-[#161a1f] p-4 text-sm text-zinc-300">
          <div className="flex gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f59e0b]" aria-hidden="true" />
            <p>
              AI 상세 분석 대신 기본 분석으로 먼저 보여드려요. LM Studio 서버, endpoint,
              모델명을 확인하면 다음 분석에서 AI 리포트를 다시 시도할 수 있습니다.
            </p>
          </div>
        </div>
      ) : null}

      <section className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5">
        <p className="text-xs font-medium text-zinc-500">
          요청 {report.requestedCount}개 / 분석 {report.analyzedCount}개
        </p>
        <h2 className="mt-2 text-base font-semibold text-zinc-100">전체 요약</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {report.report.overallSummary}
        </p>
        <p className="mt-3 text-xs leading-relaxed text-zinc-500">
          신뢰도 참고: {report.stats.confidenceLevel} · {report.report.audienceMood}
        </p>
      </section>

      {warnings.length > 0 ? (
        <section className="rounded-lg border border-[#f59e0b]/40 bg-[#161a1f] p-4">
          <h2 className="text-sm font-semibold text-zinc-100">확인하고 해석할 점</h2>
          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-zinc-400">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5">
        <h2 className="text-base font-semibold text-zinc-100">다음 액션</h2>
        <ol className="mt-3 grid gap-3 md:grid-cols-3">
          {report.report.actionItems.slice(0, 3).map((item, index) => (
            <li
              key={item}
              className="rounded-md border border-[#2a3038] bg-[#111418] p-3 text-sm leading-relaxed text-zinc-200"
            >
              <span className="mb-1 block text-xs text-[#38bdf8]">Action {index + 1}</span>
              {item}
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <ListSection title="잘하고 있는 점" items={report.report.strengths} />
        <ListSection title="다음에 더 좋아질 지점" items={report.report.improvements} />
      </div>

      <section className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5">
        <h2 className="text-base font-semibold text-zinc-100">기초 감성 비율</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {SENTIMENTS.map((sentiment) => {
            const ratio = getSentimentRatio(report.stats, sentiment.key);

            return (
              <div key={sentiment.key} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm text-zinc-300">{sentiment.label}</span>
                  <span className="text-sm tabular-nums text-zinc-100">
                    {formatPercent(ratio)} · {getSentimentCount(report.stats, sentiment.key)}개
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-sm bg-[#111418]">
                  <div
                    className="h-full"
                    style={{ width: formatPercent(ratio), backgroundColor: sentiment.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <ListSection title="근거 댓글" items={report.report.notableComments} />
        <ListSection title="반복 주제" items={report.report.recurringThemes} />
      </div>

      <details className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5">
        <summary className="cursor-pointer text-base font-semibold text-zinc-100">
          자세히 보기
        </summary>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <DetailList title="콘텐츠 아이디어" items={report.report.contentIdeas} />
          <DetailList title="분석 한계" items={[...report.report.limitations, ...warnings]} />
        </div>
      </details>
    </div>
  );
}
