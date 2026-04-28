export type YouTubeCommentThreadListResponse = {
  kind?: string;
  etag?: string;
  nextPageToken?: string;
  pageInfo?: {
    totalResults?: number;
    resultsPerPage?: number;
  };
  items?: YouTubeCommentThread[];
};

export type YouTubeCommentThread = {
  id: string;
  snippet: {
    videoId?: string;
    topLevelComment: {
      id: string;
      snippet: YouTubeCommentSnippet;
    };
    totalReplyCount?: number;
    canReply?: boolean;
  };
};

export type YouTubeCommentSnippet = {
  authorDisplayName?: string;
  textDisplay?: string;
  textOriginal?: string;
  likeCount?: number;
  publishedAt?: string;
  updatedAt?: string;
};

export type YouTubeApiErrorResponse = {
  error?: {
    code?: number;
    message?: string;
    errors?: Array<{
      message?: string;
      domain?: string;
      reason?: string;
    }>;
  };
};

export type NormalizedComment = {
  id: string;
  authorDisplayName: string;
  text: string;
  likeCount: number;
  publishedAt: string;
  updatedAt: string;
  sourceUrl: string;
};
