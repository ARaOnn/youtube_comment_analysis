import { render, screen } from "@testing-library/react";
import React from "react";

import Home from "./page";

describe("Home dashboard shell", () => {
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
    expect(screen.getByText("아직 분석한 리포트가 없습니다.")).toBeInTheDocument();
    expect(screen.getByText("최근 리포트")).toBeInTheDocument();
  });
});
