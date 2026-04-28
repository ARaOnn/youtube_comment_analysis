import type { CommentLimit } from "@/types/analysis";

import type { AppErrorCode } from "./errors";

export const DEFAULT_COMMENT_LIMIT: CommentLimit = 100;
export const COMMENT_LIMITS = [100, 200, 300] as const satisfies readonly CommentLimit[];

const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export type YouTubeUrlParseErrorReason =
  | "EMPTY_URL"
  | "INVALID_URL"
  | "UNSUPPORTED_URL"
  | "MISSING_VIDEO_ID"
  | "INVALID_VIDEO_ID";

export type YouTubeUrlParseResult =
  | { ok: true; videoId: string }
  | {
      ok: false;
      errorCode: Extract<AppErrorCode, "INVALID_URL">;
      reason: YouTubeUrlParseErrorReason;
    };

export function isCommentLimit(value: unknown): value is CommentLimit {
  return COMMENT_LIMITS.includes(value as CommentLimit);
}

export function parseYouTubeVideoId(input: string): YouTubeUrlParseResult {
  const trimmedInput = input.trim();

  if (!trimmedInput) {
    return { ok: false, errorCode: "INVALID_URL", reason: "EMPTY_URL" };
  }

  let url: URL;
  try {
    url = new URL(trimmedInput);
  } catch {
    return { ok: false, errorCode: "INVALID_URL", reason: "INVALID_URL" };
  }

  const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  const videoId = extractVideoId(url, hostname);

  if (videoId === undefined) {
    return { ok: false, errorCode: "INVALID_URL", reason: "UNSUPPORTED_URL" };
  }

  if (!videoId) {
    return { ok: false, errorCode: "INVALID_URL", reason: "MISSING_VIDEO_ID" };
  }

  if (!YOUTUBE_VIDEO_ID_PATTERN.test(videoId)) {
    return { ok: false, errorCode: "INVALID_URL", reason: "INVALID_VIDEO_ID" };
  }

  return { ok: true, videoId };
}

function extractVideoId(url: URL, hostname: string): string | undefined {
  if (hostname === "youtube.com" || hostname === "m.youtube.com") {
    if (url.pathname === "/watch") {
      return url.searchParams.get("v") ?? "";
    }

    const shortsMatch = url.pathname.match(/^\/shorts\/([^/?#]+)/);
    if (shortsMatch) {
      return shortsMatch[1] ?? "";
    }

    return undefined;
  }

  if (hostname === "youtu.be") {
    return url.pathname.split("/").filter(Boolean)[0] ?? "";
  }

  return undefined;
}
