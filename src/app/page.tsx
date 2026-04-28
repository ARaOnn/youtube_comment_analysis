import { PlayCircle } from "lucide-react";
import React from "react";

const commentOptions = [
  { value: 100, label: "100개", description: "빠른 요약" },
  { value: 200, label: "200개", description: "균형" },
  { value: 300, label: "300개", description: "더 넓은 표본" },
] as const;

export default function Home() {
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
            <h2
              id="analysis-form-title"
              className="text-base font-semibold text-zinc-100"
            >
              분석 준비
            </h2>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
              <span>YouTube API 키: 확인 필요</span>
              <span>LM Studio: 기본값 사용</span>
              <span>모델명: 확인 필요</span>
            </div>
          </div>

          <form className="grid gap-4 lg:grid-cols-[1fr_auto_auto] lg:items-end">
            <div className="space-y-2">
              <label
                htmlFor="youtube-url"
                className="block text-sm font-medium text-zinc-300"
              >
                YouTube 영상 URL
              </label>
              <input
                id="youtube-url"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-md border border-[#2a3038] bg-[#111418] px-4 py-3 text-sm text-zinc-50 placeholder:text-zinc-500"
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-zinc-300">
                댓글 수
              </legend>
              <div className="grid min-w-72 grid-cols-3 overflow-hidden rounded-md border border-[#2a3038]">
                {commentOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer flex-col border-r border-[#2a3038] bg-[#111418] px-3 py-2 last:border-r-0 has-[:checked]:bg-zinc-50 has-[:checked]:text-zinc-950"
                  >
                    <input
                      type="radio"
                      name="comment-limit"
                      value={option.value}
                      defaultChecked={option.value === 100}
                      className="sr-only"
                    />
                    <span className="text-sm font-semibold">
                      {option.label}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {option.description}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              type="button"
              disabled
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-zinc-700 px-5 py-3 text-sm font-medium text-zinc-400"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              분석 시작
            </button>
          </form>
        </section>

        <section
          aria-labelledby="empty-report-title"
          className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5"
        >
          <h2
            id="empty-report-title"
            className="text-base font-semibold text-zinc-100"
          >
            아직 분석한 리포트가 없습니다.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            API 키를 설정한 뒤 YouTube URL을 입력하면 요청한 댓글 수만큼 수집을
            시도하고, 결과 영역에 요약과 다음 액션을 먼저 보여줍니다.
          </p>
        </section>
      </div>
    </main>
  );
}
