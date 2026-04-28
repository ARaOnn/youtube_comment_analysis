export type AppErrorCode =
  | "INVALID_URL"
  | "MISSING_YOUTUBE_API_KEY"
  | "YOUTUBE_COMMENTS_DISABLED"
  | "YOUTUBE_FORBIDDEN"
  | "YOUTUBE_QUOTA_EXCEEDED"
  | "YOUTUBE_NOT_FOUND"
  | "YOUTUBE_BAD_REQUEST"
  | "YOUTUBE_NETWORK_ERROR"
  | "NO_COMMENTS"
  | "LM_STUDIO_NOT_CONFIGURED"
  | "LM_STUDIO_UNAVAILABLE"
  | "LM_STUDIO_TIMEOUT"
  | "LM_STUDIO_BAD_RESPONSE"
  | "STORAGE_UNAVAILABLE"
  | "PARTIAL_FETCH_USED"
  | "LOW_SAMPLE_SIZE";

export type AppErrorDisplayMessage = {
  problem: string;
  reason: string;
  nextActions: string[];
  technicalDetail?: string;
};

export type AppError = {
  code: AppErrorCode;
  message: AppErrorDisplayMessage;
  technicalDetail?: string;
};

const ERROR_MESSAGES: Record<AppErrorCode, AppErrorDisplayMessage> = {
  INVALID_URL: {
    problem: "YouTube 영상 URL을 확인해야 합니다.",
    reason: "지원하는 watch, youtu.be, shorts 형식에서 11자리 영상 ID를 찾지 못했습니다.",
    nextActions: ["URL을 다시 붙여넣기", "watch?v=, youtu.be, shorts URL인지 확인하기"],
  },
  MISSING_YOUTUBE_API_KEY: {
    problem: "YouTube API 키가 필요합니다.",
    reason:
      "댓글 수집은 브라우저에서 YouTube Data API를 직접 호출하므로 공개 API 키가 필요합니다.",
    nextActions: [
      "NEXT_PUBLIC_YOUTUBE_API_KEY 설정 확인하기",
      "Google Cloud HTTP referrer 제한 확인하기",
    ],
  },
  YOUTUBE_COMMENTS_DISABLED: {
    problem: "이 영상은 댓글을 가져올 수 없습니다.",
    reason: "YouTube에서 댓글이 비활성화된 영상으로 응답했습니다.",
    nextActions: ["다른 영상 URL로 다시 시도하기", "YouTube에서 댓글 공개 상태 확인하기"],
  },
  YOUTUBE_FORBIDDEN: {
    problem: "YouTube 댓글 접근 권한을 확인해야 합니다.",
    reason: "API 키 권한, referrer 제한, 영상 접근 상태 중 하나가 맞지 않을 수 있습니다.",
    nextActions: ["API 키 제한 확인하기", "영상이 공개 상태인지 확인하기", "잠시 뒤 다시 시도하기"],
  },
  YOUTUBE_QUOTA_EXCEEDED: {
    problem: "YouTube API quota를 확인해야 합니다.",
    reason: "현재 API 키의 사용량 한도에 도달했을 수 있습니다.",
    nextActions: ["Google Cloud quota 확인하기", "다른 API 키로 설정하기", "내일 다시 시도하기"],
  },
  YOUTUBE_NOT_FOUND: {
    problem: "영상을 찾을 수 없습니다.",
    reason: "영상 ID가 잘못되었거나 비공개, 삭제, 접근 제한 상태일 수 있습니다.",
    nextActions: ["URL을 다시 확인하기", "브라우저에서 영상이 열리는지 확인하기"],
  },
  YOUTUBE_BAD_REQUEST: {
    problem: "YouTube 요청 형식을 확인해야 합니다.",
    reason: "영상 ID나 요청 파라미터가 YouTube API에서 허용되지 않았습니다.",
    nextActions: ["URL을 다시 입력하기", "잠시 뒤 다시 시도하기"],
  },
  YOUTUBE_NETWORK_ERROR: {
    problem: "YouTube에 연결하지 못했습니다.",
    reason: "네트워크, 브라우저 차단, API 응답 형식 변경 중 하나가 원인일 수 있습니다.",
    nextActions: ["인터넷 연결 확인하기", "브라우저에서 YouTube 접근 확인하기", "다시 시도하기"],
  },
  NO_COMMENTS: {
    problem: "분석할 댓글이 없습니다.",
    reason: "수집 가능한 top-level 댓글이 없거나 댓글 텍스트가 비어 있습니다.",
    nextActions: ["다른 영상으로 시도하기", "YouTube에서 댓글이 있는지 확인하기"],
  },
  LM_STUDIO_NOT_CONFIGURED: {
    problem: "LM Studio 모델 설정을 확인해야 합니다.",
    reason: "모델명이 없으면 AI 상세 리포트 대신 기본 분석을 사용합니다.",
    nextActions: ["NEXT_PUBLIC_LM_STUDIO_MODEL 설정하기", "기본 분석으로 먼저 보기"],
  },
  LM_STUDIO_UNAVAILABLE: {
    problem: "LM Studio 연결을 확인해야 합니다.",
    reason: "로컬 서버가 꺼져 있거나 브라우저 CORS 요청이 허용되지 않았을 수 있습니다.",
    nextActions: [
      "LM Studio 서버를 CORS 허용 상태로 실행하기",
      "endpoint와 모델명 확인하기",
      "기본 분석으로 먼저 보기",
    ],
  },
  LM_STUDIO_TIMEOUT: {
    problem: "LM Studio 응답이 오래 걸렸습니다.",
    reason: "로컬 모델 응답이 제한 시간 안에 끝나지 않았습니다.",
    nextActions: ["더 작은 모델로 다시 시도하기", "LM Studio 상태 확인하기", "기본 분석으로 먼저 보기"],
  },
  LM_STUDIO_BAD_RESPONSE: {
    problem: "AI 리포트 응답을 읽지 못했습니다.",
    reason: "모델이 요청한 JSON 형식으로 응답하지 않았습니다.",
    nextActions: ["모델명을 확인하고 다시 시도하기", "기본 분석으로 먼저 보기"],
  },
  STORAGE_UNAVAILABLE: {
    problem: "최근 리포트를 저장하지 못했습니다.",
    reason: "브라우저 저장소가 비활성화되었거나 quota가 부족할 수 있습니다.",
    nextActions: ["현재 리포트는 그대로 볼 수 있습니다.", "브라우저 저장소 설정 확인하기"],
  },
  PARTIAL_FETCH_USED: {
    problem: "일부 댓글만 수집해 분석했습니다.",
    reason: "페이지 단위 댓글 수집 중 일부 요청은 실패했지만 충분한 댓글이 있어 분석을 계속했습니다.",
    nextActions: ["요청/분석 댓글 수 확인하기", "필요하면 다시 시도하기"],
  },
  LOW_SAMPLE_SIZE: {
    problem: "댓글 수가 적어 해석에 주의가 필요합니다.",
    reason: "분석 댓글이 20개 미만이면 전체 반응 경향으로 보기 어렵습니다.",
    nextActions: ["참고용으로만 해석하기", "댓글이 더 많은 영상으로 다시 시도하기"],
  },
};

export function getAppErrorMessage(code: AppErrorCode): AppErrorDisplayMessage {
  return ERROR_MESSAGES[code];
}

export function createAppError(code: AppErrorCode, technicalDetail?: string): AppError {
  const message = getAppErrorMessage(code);

  return {
    code,
    message: technicalDetail ? { ...message, technicalDetail } : message,
    technicalDetail,
  };
}

export function mapYouTubeErrorReason(reason: string | undefined): AppErrorCode {
  switch (reason) {
    case "commentsDisabled":
      return "YOUTUBE_COMMENTS_DISABLED";
    case "forbidden":
    case "accessNotConfigured":
    case "keyInvalid":
    case "ipRefererBlocked":
      return "YOUTUBE_FORBIDDEN";
    case "quotaExceeded":
    case "dailyLimitExceeded":
    case "userRateLimitExceeded":
      return "YOUTUBE_QUOTA_EXCEEDED";
    case "videoNotFound":
    case "notFound":
      return "YOUTUBE_NOT_FOUND";
    case "badRequest":
    case "invalidParameter":
    case "missingRequiredParameter":
      return "YOUTUBE_BAD_REQUEST";
    default:
      return "YOUTUBE_NETWORK_ERROR";
  }
}
