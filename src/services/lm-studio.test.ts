import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { generateInsightReport } from "./lm-studio";

const originalBaseUrl = process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL;
const originalModel = process.env.NEXT_PUBLIC_LM_STUDIO_MODEL;

const report = {
  overallSummary: "전체적으로 긍정 반응이 많습니다.",
  audienceMood: "차분한 기대감",
  strengths: ["설명이 명확합니다.", "예시가 좋습니다.", "흐름이 안정적입니다."],
  improvements: ["인트로를 줄이세요.", "질문에 답하세요.", "후속편 예고를 넣으세요."],
  actionItems: ["인트로에서 핵심 질문을 먼저 던지기", "반복 질문을 고정 댓글로 답하기", "후속 주제를 제목에 반영하기"],
  recurringThemes: ["설명", "속도"],
  contentIdeas: ["Q&A 영상"],
  notableComments: ["정말 도움됐어요"],
  limitations: ["대댓글 전체는 포함하지 않음"],
  evidence: [{ claim: "긍정 반응", commentIds: ["c1"] }],
};

function mockJsonResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe("generateInsightReport", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL = "http://localhost:1234/v1";
    process.env.NEXT_PUBLIC_LM_STUDIO_MODEL = "local-model";
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL = originalBaseUrl;
    process.env.NEXT_PUBLIC_LM_STUDIO_MODEL = originalModel;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("parses a normal JSON report response", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        choices: [{ message: { content: JSON.stringify(report) } }],
      }),
    );

    const result = await generateInsightReport("통계와 댓글 샘플");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:1234/v1/chat/completions",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining('"model":"local-model"'),
      }),
    );
    expect(result).toEqual(report);
  });

  it("parses a JSON report wrapped in a markdown fence", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        choices: [{ message: { content: `\`\`\`json\n${JSON.stringify(report)}\n\`\`\`` } }],
      }),
    );

    const result = await generateInsightReport("통계와 댓글 샘플");

    expect(result).toEqual(report);
  });

  it("parses the first complete JSON object when extra text is present", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        choices: [{ message: { content: `결과입니다.\n${JSON.stringify(report)}\n감사합니다.` } }],
      }),
    );

    const result = await generateInsightReport("통계와 댓글 샘플");

    expect(result).toEqual(report);
  });

  it("returns a typed error when the model name is missing", async () => {
    process.env.NEXT_PUBLIC_LM_STUDIO_MODEL = "";

    await expect(generateInsightReport("prompt")).rejects.toMatchObject({
      code: "LM_STUDIO_NOT_CONFIGURED",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns a timeout error when LM Studio does not respond in time", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal as AbortSignal | undefined;
          signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }),
    );

    const expectation = expect(generateInsightReport("prompt")).rejects.toMatchObject({
      code: "LM_STUDIO_TIMEOUT",
    });
    await vi.advanceTimersByTimeAsync(60_000);

    await expectation;
  });

  it("returns an unavailable error on fetch failure", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError("failed")));

    await expect(generateInsightReport("prompt")).rejects.toMatchObject({
      code: "LM_STUDIO_UNAVAILABLE",
    });
  });

  it("returns a bad response error when JSON parsing fails", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        choices: [{ message: { content: "not json" } }],
      }),
    );

    await expect(generateInsightReport("prompt")).rejects.toMatchObject({
      code: "LM_STUDIO_BAD_RESPONSE",
    });
  });

  it("returns a bad response error when LM Studio truncates the report", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        choices: [{ finish_reason: "length", message: { content: JSON.stringify(report) } }],
      }),
    );

    await expect(generateInsightReport("prompt")).rejects.toMatchObject({
      code: "LM_STUDIO_BAD_RESPONSE",
    });
  });
});
