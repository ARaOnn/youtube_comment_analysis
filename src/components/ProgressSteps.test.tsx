import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";

import { ProgressSteps } from "./ProgressSteps";

describe("ProgressSteps", () => {
  it("renders progress step labels and fetched comment count", () => {
    render(
      <ProgressSteps
        state={{
          status: "fetching-comments",
          requestedCount: 300,
          fetchedCount: 137,
        }}
      />,
    );

    expect(screen.getByText("URL 확인")).toBeInTheDocument();
    expect(screen.getByText("댓글 수집")).toBeInTheDocument();
    expect(screen.getByText("댓글 137 / 300개 수집 중")).toBeInTheDocument();
  });
});
