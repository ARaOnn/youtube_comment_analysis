import { createAppError, type AppError } from "../lib/errors";
import type { InsightReport } from "../types/report";

const DEFAULT_LM_STUDIO_BASE_URL = "http://localhost:1234/v1";
const LM_STUDIO_TIMEOUT_MS = 60_000;

type LmStudioChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export async function generateInsightReport(
  prompt: string,
  signal?: AbortSignal,
): Promise<InsightReport> {
  const model = process.env.NEXT_PUBLIC_LM_STUDIO_MODEL?.trim();

  if (!model) {
    throw createAppError("LM_STUDIO_NOT_CONFIGURED");
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL?.trim() || DEFAULT_LM_STUDIO_BASE_URL;
  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), LM_STUDIO_TIMEOUT_MS);
  const abortHandler = () => timeoutController.abort();

  try {
    signal?.addEventListener("abort", abortHandler, { once: true });

    const response = await fetch(`${trimTrailingSlash(baseUrl)}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 1600,
        stream: false,
        messages: [
          {
            role: "system",
            content:
              "You write Korean creator-coach reports from YouTube comment analysis. Return only a JSON object matching the requested schema.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
      signal: timeoutController.signal,
    });

    if (!response.ok) {
      throw createAppError("LM_STUDIO_UNAVAILABLE", `HTTP ${response.status}`);
    }

    const body = (await response.json()) as LmStudioChatCompletionResponse;
    const content = body.choices?.[0]?.message?.content;

    if (!content) {
      throw createAppError("LM_STUDIO_BAD_RESPONSE", "Missing assistant content");
    }

    return parseInsightReport(content);
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }

    if (isAbortError(error) && !signal?.aborted) {
      throw createAppError("LM_STUDIO_TIMEOUT");
    }

    if (isAbortError(error)) {
      throw createAppError("LM_STUDIO_UNAVAILABLE", "Request aborted");
    }

    throw createAppError(
      "LM_STUDIO_UNAVAILABLE",
      error instanceof Error ? error.message : String(error),
    );
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abortHandler);
  }
}

function parseInsightReport(content: string): InsightReport {
  try {
    const parsed = JSON.parse(stripJsonFence(content)) as InsightReport;
    assertInsightReport(parsed);
    return parsed;
  } catch (error) {
    throw createAppError(
      "LM_STUDIO_BAD_RESPONSE",
      error instanceof Error ? error.message : String(error),
    );
  }
}

function stripJsonFence(content: string): string {
  const trimmed = content.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced?.[1]?.trim() ?? trimmed;
}

function assertInsightReport(report: InsightReport): asserts report is InsightReport {
  if (
    !report ||
    typeof report.overallSummary !== "string" ||
    typeof report.audienceMood !== "string" ||
    !Array.isArray(report.strengths) ||
    !Array.isArray(report.improvements) ||
    !Array.isArray(report.actionItems) ||
    !Array.isArray(report.recurringThemes) ||
    !Array.isArray(report.contentIdeas) ||
    !Array.isArray(report.notableComments) ||
    !Array.isArray(report.limitations) ||
    !Array.isArray(report.evidence)
  ) {
    throw new Error("Insight report schema is invalid");
  }
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function isAppError(error: unknown): error is AppError {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "object"
  );
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}
