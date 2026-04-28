import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fetchVideoComments } from "./youtube";

const originalApiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;

function createThread(id: string, text: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    snippet: {
      videoId: "video1234567",
      topLevelComment: {
        id,
        snippet: {
          authorDisplayName: "Author",
          textDisplay: text,
          textOriginal: text,
          likeCount: 3,
          publishedAt: "2026-04-29T00:00:00Z",
          updatedAt: "2026-04-29T00:00:00Z",
          ...overrides,
        },
      },
    },
  };
}

function mockJsonResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe("fetchVideoComments", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_YOUTUBE_API_KEY = "test-key";
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_YOUTUBE_API_KEY = originalApiKey;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    [100, 1],
    [200, 2],
    [300, 3],
  ] as const)("calls YouTube once per 100 comments for limit %i", async (limit, calls) => {
    const fetchMock = vi.mocked(fetch);
    for (let index = 0; index < calls; index += 1) {
      fetchMock.mockImplementationOnce(() =>
        mockJsonResponse({
          nextPageToken: index < calls - 1 ? `page-${index + 1}` : undefined,
          items: [createThread(`comment-${index}`, `좋아요 ${index}`)],
        }),
      );
    }

    await fetchVideoComments("video1234567", limit);

    expect(fetchMock).toHaveBeenCalledTimes(calls);
  });

  it("stops early when nextPageToken is missing", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        items: [createThread("comment-1", "좋아요")],
      }),
    );

    const result = await fetchVideoComments("video1234567", 300);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.comments).toHaveLength(1);
  });

  it("returns fewer comments than requested when YouTube has fewer comments", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        items: [createThread("comment-1", "좋아요"), createThread("comment-2", "유익해요")],
      }),
    );

    const result = await fetchVideoComments("video1234567", 100);

    expect(result.requestedCount).toBe(100);
    expect(result.fetchedCount).toBe(2);
    expect(result.comments).toHaveLength(2);
  });

  it("deduplicates by thread id and excludes empty comments", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        items: [
          createThread("comment-1", "좋아요"),
          createThread("comment-1", "중복"),
          createThread("comment-2", "   "),
          createThread("comment-3", "", { textDisplay: "", textOriginal: "" }),
        ],
      }),
    );

    const result = await fetchVideoComments("video1234567", 100);

    expect(result.comments).toEqual([
      expect.objectContaining({ id: "comment-1", text: "좋아요" }),
    ]);
  });

  it("continues with a partial fetch warning when a later page fails after 20 comments", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        nextPageToken: "next",
        items: Array.from({ length: 20 }, (_, index) =>
          createThread(`comment-${index}`, `댓글 ${index}`),
        ),
      }),
    );
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError("network")));

    const result = await fetchVideoComments("video1234567", 200);

    expect(result.comments).toHaveLength(20);
    expect(result.warnings).toEqual([expect.objectContaining({ code: "PARTIAL_FETCH_USED" })]);
  });

  it("throws when a later page fails before 20 comments are collected", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse({
        nextPageToken: "next",
        items: [createThread("comment-1", "좋아요")],
      }),
    );
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError("network")));

    await expect(fetchVideoComments("video1234567", 200)).rejects.toMatchObject({
      code: "YOUTUBE_NETWORK_ERROR",
    });
  });

  it.each([
    [400, "badRequest", "YOUTUBE_BAD_REQUEST"],
    [403, "commentsDisabled", "YOUTUBE_COMMENTS_DISABLED"],
    [403, "quotaExceeded", "YOUTUBE_QUOTA_EXCEEDED"],
    [403, "forbidden", "YOUTUBE_FORBIDDEN"],
    [404, "videoNotFound", "YOUTUBE_NOT_FOUND"],
  ] as const)("maps YouTube %i %s to %s", async (status, reason, code) => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() =>
      mockJsonResponse(
        {
          error: {
            code: status,
            errors: [{ reason }],
            message: reason,
          },
        },
        false,
        status,
      ),
    );

    await expect(fetchVideoComments("video1234567", 100)).rejects.toMatchObject({ code });
  });

  it("maps network errors", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError("network")));

    await expect(fetchVideoComments("video1234567", 100)).rejects.toMatchObject({
      code: "YOUTUBE_NETWORK_ERROR",
    });
  });
});
