import type { StoredReport } from "@/types/report";

import { getAppErrorMessage, type AppErrorCode, type AppErrorDisplayMessage } from "./errors";

export const RECENT_REPORTS_STORAGE_KEY =
  "youtube-comment-insight:recent-reports";

const MAX_RECENT_REPORTS = 5;

type StorageFailure = {
  ok: false;
  errorCode: Extract<AppErrorCode, "STORAGE_UNAVAILABLE">;
  message: AppErrorDisplayMessage;
};

export type LoadRecentReportsResult =
  | { ok: true; reports: StoredReport[] }
  | StorageFailure;

export type SaveRecentReportResult =
  | { ok: true; reports: StoredReport[] }
  | StorageFailure;

export function loadRecentReports(): LoadRecentReportsResult {
  const storage = getStorage();

  if (!storage) {
    return storageFailure();
  }

  try {
    const rawValue = storage.getItem(RECENT_REPORTS_STORAGE_KEY);
    if (!rawValue) {
      return { ok: true, reports: [] };
    }

    const parsedValue: unknown = JSON.parse(rawValue);
    if (!Array.isArray(parsedValue)) {
      return { ok: true, reports: [] };
    }

    return {
      ok: true,
      reports: parsedValue.filter(isStoredReport).slice(0, MAX_RECENT_REPORTS),
    };
  } catch {
    return storageFailure();
  }
}

export function saveRecentReport(report: StoredReport): SaveRecentReportResult {
  const storage = getStorage();

  if (!storage) {
    return storageFailure();
  }

  const currentReportsResult = loadRecentReports();
  const currentReports = currentReportsResult.ok ? currentReportsResult.reports : [];
  const nextReports = [
    report,
    ...currentReports.filter(
      (currentReport) =>
        currentReport.videoId !== report.videoId ||
        currentReport.requestedCount !== report.requestedCount,
    ),
  ].slice(0, MAX_RECENT_REPORTS);

  try {
    storage.setItem(RECENT_REPORTS_STORAGE_KEY, JSON.stringify(nextReports));
    return { ok: true, reports: nextReports };
  } catch {
    return storageFailure();
  }
}

function getStorage(): Storage | undefined {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return undefined;
    }

    return window.localStorage;
  } catch {
    return undefined;
  }
}

function storageFailure(): StorageFailure {
  return {
    ok: false,
    errorCode: "STORAGE_UNAVAILABLE",
    message: getAppErrorMessage("STORAGE_UNAVAILABLE"),
  };
}

function isStoredReport(value: unknown): value is StoredReport {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<StoredReport>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.videoId === "string" &&
    typeof candidate.sourceUrl === "string" &&
    typeof candidate.createdAt === "string" &&
    (candidate.requestedCount === 100 ||
      candidate.requestedCount === 200 ||
      candidate.requestedCount === 300) &&
    typeof candidate.analyzedCount === "number" &&
    typeof candidate.fallback === "boolean" &&
    Array.isArray(candidate.warningMessages) &&
    typeof candidate.stats === "object" &&
    typeof candidate.report === "object"
  );
}
