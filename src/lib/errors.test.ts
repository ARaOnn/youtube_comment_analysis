import { getAppErrorMessage, mapYouTubeErrorReason } from "./errors";

describe("app error messages", () => {
  it("includes problem, reason, and next actions for each display message", () => {
    const message = getAppErrorMessage("INVALID_URL");

    expect(message.problem).toBeTruthy();
    expect(message.reason).toBeTruthy();
    expect(message.nextActions.length).toBeGreaterThan(0);
  });

  it("maps YouTube API reasons to app error codes", () => {
    expect(mapYouTubeErrorReason("commentsDisabled")).toBe(
      "YOUTUBE_COMMENTS_DISABLED",
    );
    expect(mapYouTubeErrorReason("quotaExceeded")).toBe("YOUTUBE_QUOTA_EXCEEDED");
    expect(mapYouTubeErrorReason("videoNotFound")).toBe("YOUTUBE_NOT_FOUND");
    expect(mapYouTubeErrorReason("badRequest")).toBe("YOUTUBE_BAD_REQUEST");
    expect(mapYouTubeErrorReason("unknown")).toBe("YOUTUBE_NETWORK_ERROR");
  });
});
