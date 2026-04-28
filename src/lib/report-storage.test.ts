import type { StoredReport } from "@/types/report";

import {
  RECENT_REPORTS_STORAGE_KEY,
  loadRecentReports,
  saveRecentReport,
} from "./report-storage";

function makeReport(
  overrides: Partial<StoredReport> & Pick<StoredReport, "id" | "videoId">,
): StoredReport {
  return {
    id: overrides.id,
    videoId: overrides.videoId,
    sourceUrl: `https://www.youtube.com/watch?v=${overrides.videoId}`,
    createdAt: overrides.createdAt ?? "2026-04-29T00:00:00.000Z",
    requestedCount: overrides.requestedCount ?? 100,
    analyzedCount: overrides.analyzedCount ?? 100,
    stats: {
      requestedCount: overrides.requestedCount ?? 100,
      fetchedCount: overrides.analyzedCount ?? 100,
      analyzedCount: overrides.analyzedCount ?? 100,
      positiveCount: 40,
      neutralCount: 40,
      negativeCount: 20,
      positiveRatio: 0.4,
      neutralRatio: 0.4,
      negativeRatio: 0.2,
      averageLikeCount: 3,
      confidenceLevel: "medium",
      warnings: [],
    },
    report: {
      overallSummary: "요약",
      audienceMood: "차분한 반응",
      strengths: ["강점"],
      improvements: ["개선점"],
      actionItems: ["다음 액션"],
      recurringThemes: ["반복 주제"],
      contentIdeas: ["콘텐츠 아이디어"],
      notableComments: ["대표 댓글"],
      limitations: ["대댓글 전체는 포함하지 않음"],
      evidence: [],
    },
    fallback: false,
    warningMessages: [],
    ...overrides,
  };
}

describe("recent report storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores at most five recent reports", () => {
    for (let index = 0; index < 6; index += 1) {
      const result = saveRecentReport(
        makeReport({
          id: `report-${index}`,
          videoId: `videoid000${index}`.slice(0, 11),
          createdAt: `2026-04-29T00:00:0${index}.000Z`,
        }),
      );

      expect(result.ok).toBe(true);
    }

    const result = loadRecentReports();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reports).toHaveLength(5);
      expect(result.reports.map((report) => report.id)).toEqual([
        "report-5",
        "report-4",
        "report-3",
        "report-2",
        "report-1",
      ]);
    }
  });

  it("moves the same video and requested count to the front on reanalysis", () => {
    saveRecentReport(makeReport({ id: "old", videoId: "dQw4w9WgXcQ" }));
    saveRecentReport(makeReport({ id: "other", videoId: "abcde12345Z" }));
    saveRecentReport(
      makeReport({
        id: "new",
        videoId: "dQw4w9WgXcQ",
        requestedCount: 100,
        createdAt: "2026-04-29T00:01:00.000Z",
      }),
    );

    const result = loadRecentReports();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reports.map((report) => report.id)).toEqual(["new", "other"]);
    }
  });

  it("keeps separate entries for the same video with different requested counts", () => {
    saveRecentReport(
      makeReport({ id: "limit-100", videoId: "dQw4w9WgXcQ", requestedCount: 100 }),
    );
    saveRecentReport(
      makeReport({ id: "limit-200", videoId: "dQw4w9WgXcQ", requestedCount: 200 }),
    );

    const result = loadRecentReports();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.reports.map((report) => report.id)).toEqual([
        "limit-200",
        "limit-100",
      ]);
    }
  });

  it("returns a failure result instead of throwing when storage is unavailable", () => {
    const originalSetItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    const result = saveRecentReport(makeReport({ id: "blocked", videoId: "dQw4w9WgXcQ" }));

    expect(result).toEqual({
      ok: false,
      errorCode: "STORAGE_UNAVAILABLE",
      message: expect.objectContaining({
        nextActions: expect.arrayContaining(["현재 리포트는 그대로 볼 수 있습니다."]),
      }),
    });

    Storage.prototype.setItem = originalSetItem;
  });

  it("returns an empty list when nothing is stored", () => {
    const result = loadRecentReports();

    expect(result).toEqual({ ok: true, reports: [] });
  });

  it("uses the documented storage key", () => {
    expect(RECENT_REPORTS_STORAGE_KEY).toBe(
      "youtube-comment-insight:recent-reports",
    );
  });
});
