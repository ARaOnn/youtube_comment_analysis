import type { AppError } from "@/lib/errors";
import { AlertTriangle } from "lucide-react";
import React from "react";

type ErrorRecoveryProps = {
  error: AppError;
  onRetry?: () => void;
  onEditUrl?: () => void;
  onUseFallback?: () => void;
  onCheckSettings?: () => void;
};

export function ErrorRecovery({
  error,
  onRetry,
  onEditUrl,
  onUseFallback,
  onCheckSettings,
}: ErrorRecoveryProps) {
  return (
    <section className="rounded-lg border border-[#f59e0b]/60 bg-[#161a1f] p-5">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#f59e0b]" aria-hidden="true" />
        <div className="min-w-0 space-y-2">
          <h2 className="text-base font-semibold text-zinc-100">{error.message.problem}</h2>
          <p className="text-sm leading-relaxed text-zinc-300">{error.message.reason}</p>
          <ul className="space-y-1 text-xs leading-relaxed text-zinc-500">
            {error.message.nextActions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
          >
            다시 시도
          </button>
        ) : null}
        {onEditUrl ? (
          <button
            type="button"
            onClick={onEditUrl}
            className="rounded-md border border-[#2a3038] px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-[#1d2229]"
          >
            URL 수정
          </button>
        ) : null}
        {onUseFallback ? (
          <button
            type="button"
            onClick={onUseFallback}
            className="rounded-md border border-[#2a3038] px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-[#1d2229]"
          >
            기본 분석 보기
          </button>
        ) : null}
        {onCheckSettings ? (
          <button
            type="button"
            onClick={onCheckSettings}
            className="rounded-md border border-[#2a3038] px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-[#1d2229]"
          >
            설정 확인
          </button>
        ) : null}
      </div>

      {error.technicalDetail ? (
        <details className="mt-4 text-xs text-zinc-500">
          <summary className="cursor-pointer text-zinc-400">자세한 오류 보기</summary>
          <pre className="mt-2 whitespace-pre-wrap break-words rounded-md bg-[#111418] p-3">
            {error.technicalDetail}
          </pre>
        </details>
      ) : null}
    </section>
  );
}
