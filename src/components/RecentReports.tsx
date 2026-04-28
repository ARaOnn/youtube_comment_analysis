import type { StoredReport } from "@/types/report";
import React from "react";

type RecentReportsProps = {
  reports: StoredReport[];
  onRestore: (report: StoredReport) => void;
};

export function RecentReports({ reports, onRestore }: RecentReportsProps) {
  return (
    <section className="rounded-lg border border-[#2a3038] bg-[#161a1f] p-5">
      <h2 className="text-base font-semibold text-zinc-100">최근 리포트</h2>
      {reports.length === 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          아직 저장된 최근 리포트가 없습니다. 분석 후 이 브라우저에 최대 5개까지 남습니다.
        </p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {reports.slice(0, 5).map((report) => (
            <li key={report.id}>
              <button
                type="button"
                onClick={() => onRestore(report)}
                className="w-full rounded-md border border-[#2a3038] bg-[#111418] px-3 py-2 text-left text-sm text-zinc-300 hover:bg-[#1d2229]"
              >
                <span className="block font-medium text-zinc-100">{report.videoId}</span>
                <span className="mt-1 block text-xs text-zinc-500">
                  {new Date(report.createdAt).toLocaleString("ko-KR")} · 요청{" "}
                  {report.requestedCount}개 / 분석 {report.analyzedCount}개
                  {report.fallback ? " · 기본 분석" : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs leading-relaxed text-zinc-500">
        공용 PC에서는 브라우저 데이터를 삭제해 최근 리포트 기록을 정리하세요.
      </p>
    </section>
  );
}
