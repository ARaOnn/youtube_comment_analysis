import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";

import { ReportDashboard } from "./ReportDashboard";
import { makeStoredReport } from "./test-utils";

describe("ReportDashboard", () => {
  it("renders the fallback banner and puts action items before sentiment", () => {
    render(<ReportDashboard report={makeStoredReport({ fallback: true })} />);

    const actionHeading = screen.getByRole("heading", { name: "다음 액션" });
    const sentimentHeading = screen.getByRole("heading", { name: "기초 감성 비율" });

    expect(screen.getByText(/AI 상세 분석 대신 기본 분석/)).toBeInTheDocument();
    expect(actionHeading.compareDocumentPosition(sentimentHeading)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
});
