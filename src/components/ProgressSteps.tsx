import type { AnalysisState } from "@/types/analysis";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import React from "react";

const STEPS = [
  { key: "validating", label: "URL 확인" },
  { key: "fetching-comments", label: "댓글 수집" },
  { key: "normalizing", label: "댓글 정리" },
  { key: "analyzing-sentiment", label: "감성 분류" },
  { key: "generating-report", label: "리포트 생성" },
  { key: "saving-report", label: "저장" },
] as const;

type StepKey = (typeof STEPS)[number]["key"];

const STEP_INDEX: Record<StepKey, number> = STEPS.reduce(
  (accumulator, step, index) => ({ ...accumulator, [step.key]: index }),
  {} as Record<StepKey, number>,
);

function getCurrentStep(state: AnalysisState): StepKey | null {
  if (state.status === "completed") {
    return "saving-report";
  }
  if (state.status === "failed" || state.status === "idle") {
    return null;
  }
  return state.status;
}

function getStatusLabel(state: AnalysisState): string {
  switch (state.status) {
    case "idle":
      return "분석을 시작하면 단계별 진행 상황을 표시합니다.";
    case "validating":
      return "URL을 확인하는 중";
    case "fetching-comments":
      return `댓글 ${state.fetchedCount} / ${state.requestedCount}개 수집 중`;
    case "normalizing":
      return `댓글 ${state.fetchedCount}개 정리 중`;
    case "analyzing-sentiment":
      return `댓글 ${state.analyzedCount}개 감성 분류 중`;
    case "generating-report":
      return state.fallbackAvailable
        ? "LM Studio가 답변을 만드는 중, 기본 분석도 준비됨"
        : "LM Studio가 답변을 만드는 중";
    case "saving-report":
      return "최근 리포트에 저장하는 중";
    case "completed":
      return "분석 완료";
    case "failed":
      return "확인이 필요한 상태입니다. 아래 복구 행동을 확인하세요.";
  }
}

type ProgressStepsProps = {
  state: AnalysisState;
};

export function ProgressSteps({ state }: ProgressStepsProps) {
  const currentStep = getCurrentStep(state);
  const currentIndex = currentStep ? STEP_INDEX[currentStep] : -1;

  return (
    <section
      aria-label="분석 진행 상태"
      className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5"
    >
      <p className="text-sm font-medium text-zinc-100" aria-live="polite">
        {getStatusLabel(state)}
      </p>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        {STEPS.map((step, index) => {
          const done = currentIndex > index || state.status === "completed";
          const active = currentIndex === index && state.status !== "completed";

          return (
            <li
              key={step.key}
              className="flex min-w-0 items-center gap-2 rounded-md border border-[#2a3038] bg-[#111418] px-3 py-2 text-xs text-zinc-300"
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22c55e]" aria-hidden="true" />
              ) : active ? (
                <Loader2 className="h-4 w-4 shrink-0 text-[#38bdf8]" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
              )}
              <span className="truncate">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
