import { render, screen } from "@testing-library/react";
import React from "react";

import Home from "./page";

describe("Home dashboard shell", () => {
  it("renders an analysis tool empty state with default comment count", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "YouTube Comment Insight" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("YouTube URL을 넣으면 댓글 반응과 개선 액션을 한국어로 정리합니다."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("YouTube 영상 URL")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /100개/ })).toBeChecked();
    expect(
      screen.getByRole("button", { name: "분석 시작" }),
    ).toBeDisabled();
    expect(screen.getByText("아직 분석한 리포트가 없습니다.")).toBeInTheDocument();
  });
});
