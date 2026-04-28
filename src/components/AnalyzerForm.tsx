"use client";

import type { CommentLimit } from "@/types/analysis";
import { PlayCircle } from "lucide-react";
import React, { useId, useState } from "react";

const COMMENT_OPTIONS: Array<{
  value: CommentLimit;
  label: string;
  description: string;
}> = [
  { value: 100, label: "100개", description: "빠른 요약" },
  { value: 200, label: "200개", description: "균형" },
  { value: 300, label: "300개", description: "더 넓은 표본" },
];

type AnalyzerFormProps = {
  youtubeApiKeyReady: boolean;
  isAnalyzing?: boolean;
  onAnalyze: (input: { url: string; limit: CommentLimit }) => void;
};

export function AnalyzerForm({
  youtubeApiKeyReady,
  isAnalyzing = false,
  onAnalyze,
}: AnalyzerFormProps) {
  const [url, setUrl] = useState("");
  const [limit, setLimit] = useState<CommentLimit>(100);
  const [touched, setTouched] = useState(false);
  const errorId = useId();
  const disabledReasonId = useId();

  const trimmedUrl = url.trim();
  const urlError = touched && trimmedUrl.length === 0 ? "YouTube 영상 URL을 입력하세요." : "";
  const disabledReason = !youtubeApiKeyReady
    ? "NEXT_PUBLIC_YOUTUBE_API_KEY가 필요해서 댓글 수집을 시작할 수 없습니다."
    : "";
  const buttonDisabled = isAnalyzing || !youtubeApiKeyReady;

  return (
    <form
      className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        setTouched(true);

        if (trimmedUrl.length === 0 || buttonDisabled) {
          return;
        }

        onAnalyze({ url: trimmedUrl, limit });
      }}
    >
      <div className="space-y-2">
        <label htmlFor="youtube-url" className="block text-sm font-medium text-zinc-300">
          YouTube 영상 URL
        </label>
        <input
          id="youtube-url"
          type="url"
          value={url}
          onBlur={() => {
            setTouched(true);
            setUrl((current) => current.trim());
          }}
          onChange={(event) => {
            setUrl(event.target.value);
          }}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-describedby={urlError ? errorId : undefined}
          className="w-full rounded-md border border-[#2a3038] bg-[#111418] px-4 py-3 text-sm text-zinc-50 placeholder:text-zinc-500"
        />
        {urlError ? (
          <p id={errorId} className="text-xs leading-relaxed text-amber-400">
            {urlError} URL을 확인한 뒤 다시 시도하세요.
          </p>
        ) : null}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-zinc-300">댓글 수</legend>
        <div className="grid min-w-0 grid-cols-3 overflow-hidden rounded-md border border-[#2a3038] sm:min-w-72">
          {COMMENT_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex min-w-0 cursor-pointer flex-col border-r border-[#2a3038] bg-[#111418] px-2 py-2 text-center last:border-r-0 has-[:checked]:border-zinc-50 has-[:checked]:bg-zinc-50 has-[:checked]:text-zinc-950 sm:px-3"
            >
              <input
                type="radio"
                name="comment-limit"
                value={option.value}
                checked={limit === option.value}
                onChange={() => {
                  setLimit(option.value);
                }}
                disabled={isAnalyzing}
                className="sr-only"
              />
              <span className="truncate text-sm font-semibold">{option.label}</span>
              <span className="truncate text-xs text-zinc-500">{option.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <button
          type="submit"
          disabled={buttonDisabled}
          aria-describedby={disabledReason ? disabledReasonId : undefined}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-zinc-50 px-5 py-3 text-sm font-medium text-zinc-950 hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400 lg:w-auto"
        >
          <PlayCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          분석 시작
        </button>
        {disabledReason ? (
          <p id={disabledReasonId} className="max-w-56 text-xs leading-relaxed text-zinc-500">
            {disabledReason}
          </p>
        ) : null}
      </div>
    </form>
  );
}
