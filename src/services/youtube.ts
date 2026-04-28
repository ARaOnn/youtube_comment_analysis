import { createAppError, mapYouTubeErrorReason, type AppError } from "../lib/errors";
import type { CommentLimit } from "../types/analysis";
import type {
  NormalizedComment,
  YouTubeApiErrorResponse,
  YouTubeCommentThread,
  YouTubeCommentThreadListResponse,
} from "../types/youtube";

const YOUTUBE_COMMENT_THREADS_URL = "https://www.googleapis.com/youtube/v3/commentThreads";
const PAGE_SIZE = 100;
const MIN_PARTIAL_COMMENT_COUNT = 20;

export type FetchVideoCommentsResult = {
  requestedCount: CommentLimit;
  fetchedCount: number;
  comments: NormalizedComment[];
  warnings: AppError[];
};

export async function fetchVideoComments(
  videoId: string,
  limit: CommentLimit,
  signal?: AbortSignal,
  onProgress?: (fetchedCount: number) => void,
): Promise<FetchVideoCommentsResult> {
  const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY?.trim();

  if (!apiKey) {
    throw createAppError("MISSING_YOUTUBE_API_KEY");
  }

  const comments = new Map<string, NormalizedComment>();
  let pageToken: string | undefined;
  const maxPages = limit / PAGE_SIZE;

  for (let page = 0; page < maxPages; page += 1) {
    try {
      const response = await fetch(buildCommentsUrl(videoId, apiKey, pageToken), { signal });
      const body = (await response.json().catch(() => ({}))) as
        | YouTubeCommentThreadListResponse
        | YouTubeApiErrorResponse;

      if (!response.ok) {
        throw mapYouTubeApiError(body as YouTubeApiErrorResponse, response.status);
      }

      const data = body as YouTubeCommentThreadListResponse;
      for (const item of data.items ?? []) {
        const normalized = normalizeComment(item, videoId);
        if (normalized && !comments.has(normalized.id)) {
          comments.set(normalized.id, normalized);
        }

        if (comments.size >= limit) {
          break;
        }
      }

      onProgress?.(comments.size);

      pageToken = data.nextPageToken;
      if (!pageToken || comments.size >= limit) {
        break;
      }
    } catch (error) {
      if (isAppError(error)) {
        if (comments.size >= MIN_PARTIAL_COMMENT_COUNT) {
          return buildPartialResult(limit, comments, error.technicalDetail ?? error.code);
        }

        throw error;
      }

      const appError = createAppError(
        "YOUTUBE_NETWORK_ERROR",
        error instanceof Error ? error.message : String(error),
      );

      if (comments.size >= MIN_PARTIAL_COMMENT_COUNT) {
        return buildPartialResult(limit, comments, appError.technicalDetail ?? appError.code);
      }

      throw appError;
    }
  }

  if (comments.size === 0) {
    throw createAppError("NO_COMMENTS");
  }

  return {
    requestedCount: limit,
    fetchedCount: comments.size,
    comments: Array.from(comments.values()).slice(0, limit),
    warnings: [],
  };
}

function buildCommentsUrl(videoId: string, apiKey: string, pageToken?: string): string {
  const url = new URL(YOUTUBE_COMMENT_THREADS_URL);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("videoId", videoId);
  url.searchParams.set("textFormat", "plainText");
  url.searchParams.set("maxResults", String(PAGE_SIZE));
  url.searchParams.set("key", apiKey);

  if (pageToken) {
    url.searchParams.set("pageToken", pageToken);
  }

  return url.toString();
}

function normalizeComment(
  thread: YouTubeCommentThread,
  videoId: string,
): NormalizedComment | undefined {
  const snippet = thread.snippet.topLevelComment.snippet;
  const text = (snippet.textOriginal || snippet.textDisplay || "").trim();

  if (!text) {
    return undefined;
  }

  return {
    id: thread.id,
    authorDisplayName: snippet.authorDisplayName ?? "",
    text,
    likeCount: snippet.likeCount ?? 0,
    publishedAt: snippet.publishedAt ?? "",
    updatedAt: snippet.updatedAt ?? snippet.publishedAt ?? "",
    sourceUrl: `https://www.youtube.com/watch?v=${videoId}&lc=${thread.id}`,
  };
}

function mapYouTubeApiError(body: YouTubeApiErrorResponse, status: number): AppError {
  const reason = body.error?.errors?.[0]?.reason;
  const fallbackCode =
    status === 400
      ? "YOUTUBE_BAD_REQUEST"
      : status === 403
        ? "YOUTUBE_FORBIDDEN"
        : status === 404
          ? "YOUTUBE_NOT_FOUND"
          : "YOUTUBE_NETWORK_ERROR";
  const code = reason ? mapYouTubeErrorReason(reason) : fallbackCode;
  const detail = body.error?.message ?? reason ?? `HTTP ${status}`;

  return createAppError(code, detail);
}

function buildPartialResult(
  limit: CommentLimit,
  comments: Map<string, NormalizedComment>,
  technicalDetail: string,
): FetchVideoCommentsResult {
  return {
    requestedCount: limit,
    fetchedCount: comments.size,
    comments: Array.from(comments.values()).slice(0, limit),
    warnings: [createAppError("PARTIAL_FETCH_USED", technicalDetail)],
  };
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
