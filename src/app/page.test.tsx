import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createAppError } from "../lib/errors";
import { makeStoredReport } from "../components/test-utils";
import Home from "./page";

const fetchVideoCommentsMock = vi.fn();
const generateInsightReportMock = vi.fn();

vi.mock("../services/youtube", () => ({
  fetchVideoComments: (...args: unknown[]) => fetchVideoCommentsMock(...args),
}));

vi.mock("../services/lm-studio", () => ({
  generateInsightReport: (...args: unknown[]) => generateInsightReportMock(...args),
}));

describe("Home dashboard integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_YOUTUBE_API_KEY = "test-key";
    process.env.NEXT_PUBLIC_LM_STUDIO_BASE_URL = "http://localhost:1234/v1";
    process.env.NEXT_PUBLIC_LM_STUDIO_MODEL = "test-model";
    window.localStorage.clear();
  });

  it("renders the analysis tool instead of a landing page", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "YouTube Comment Insight" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("YouTube URL을 넣으면 댓글 반응과 개선 액션을 한국어로 정리합니다."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("YouTube 영상 URL")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /100개/ })).toBeChecked();
    expect(screen.getByText("아직 분석 리포트가 없습니다.")).toBeInTheDocument();
    expect(screen.getByText("최근 리포트")).toBeInTheDocument();
  });

  it("orchestrates comments, fallback report, and recent report storage", async () => {
    const user = userEvent.setup();
    fetchVideoCommentsMock.mockResolvedValue({
      requestedCount: 100,
      fetchedCount: 2,
      comments: [
        makeComment("c1", "설명이 좋아요. 다음 편도 기대합니다.", 7),
        makeComment("c2", "예시가 부족해서 조금 아쉬워요.", 2),
      ],
      warnings: [],
    });
    generateInsightReportMock.mockRejectedValue(createAppError("LM_STUDIO_UNAVAILABLE"));

    render(<Home />);

    await user.type(
      screen.getByLabelText("YouTube 영상 URL"),
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    );
    await user.click(screen.getByRole("button", { name: /분석 시작/ }));

    expect(await screen.findByText("분석 완료")).toBeInTheDocument();
    expect(screen.getByText(/AI 상세 분석 대신 기본 분석/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "다음 액션" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "기초 감성 비율" })).toBeInTheDocument();
    expect(screen.getAllByText(/댓글 수가 20개 미만/).length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(window.localStorage.getItem("youtube-comment-insight:recent-reports")).toContain(
        "dQw4w9WgXcQ",
      );
    });
  });

  it("restores a recent report from localStorage", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      "youtube-comment-insight:recent-reports",
      JSON.stringify([makeStoredReport({ id: "stored-report" })]),
    );

    render(<Home />);

    await user.click(screen.getByRole("button", { name: /dQw4w9WgXcQ/ }));

    expect(
      screen.getByText("댓글 반응은 대체로 긍정적이며 다음 콘텐츠에 반영할 단서가 있습니다."),
    ).toBeInTheDocument();
    expect(screen.getByText("분석 완료")).toBeInTheDocument();
  });
});

function makeComment(id: string, text: string, likeCount: number) {
  return {
    id,
    authorDisplayName: "viewer",
    text,
    likeCount,
    publishedAt: "2026-04-29T00:00:00.000Z",
    updatedAt: "2026-04-29T00:00:00.000Z",
    sourceUrl: `https://www.youtube.com/watch?v=dQw4w9WgXcQ&lc=${id}`,
  };
}
