import {
  DEFAULT_COMMENT_LIMIT,
  isCommentLimit,
  parseYouTubeVideoId,
} from "./youtube-url";

describe("parseYouTubeVideoId", () => {
  it("parses a watch URL", () => {
    expect(
      parseYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
    ).toEqual({ ok: true, videoId: "dQw4w9WgXcQ" });
  });

  it("parses a youtu.be URL", () => {
    expect(parseYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toEqual({
      ok: true,
      videoId: "dQw4w9WgXcQ",
    });
  });

  it("parses a shorts URL", () => {
    expect(
      parseYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ"),
    ).toEqual({ ok: true, videoId: "dQw4w9WgXcQ" });
  });

  it("parses supported URLs with extra query strings", () => {
    expect(
      parseYouTubeVideoId(
        "  https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12s&ab_channel=test  ",
      ),
    ).toEqual({ ok: true, videoId: "dQw4w9WgXcQ" });

    expect(
      parseYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?si=abc123"),
    ).toEqual({ ok: true, videoId: "dQw4w9WgXcQ" });
  });

  it("rejects an empty URL", () => {
    expect(parseYouTubeVideoId("   ")).toEqual({
      ok: false,
      errorCode: "INVALID_URL",
      reason: "EMPTY_URL",
    });
  });

  it("rejects unsupported or malformed URLs", () => {
    expect(parseYouTubeVideoId("https://example.com/watch?v=dQw4w9WgXcQ")).toEqual({
      ok: false,
      errorCode: "INVALID_URL",
      reason: "UNSUPPORTED_URL",
    });

    expect(parseYouTubeVideoId("https://www.youtube.com/watch?v=short")).toEqual({
      ok: false,
      errorCode: "INVALID_URL",
      reason: "INVALID_VIDEO_ID",
    });
  });
});

describe("comment limit utilities", () => {
  it("uses 100 as the default comment limit", () => {
    expect(DEFAULT_COMMENT_LIMIT).toBe(100);
  });

  it("accepts only the supported comment limits", () => {
    expect(isCommentLimit(100)).toBe(true);
    expect(isCommentLimit(200)).toBe(true);
    expect(isCommentLimit(300)).toBe(true);
    expect(isCommentLimit(50)).toBe(false);
  });
});
