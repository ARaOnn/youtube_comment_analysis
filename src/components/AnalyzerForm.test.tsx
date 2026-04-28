import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import { AnalyzerForm } from "./AnalyzerForm";

describe("AnalyzerForm", () => {
  it("shows 100 comments as the default limit", () => {
    render(<AnalyzerForm youtubeApiKeyReady onAnalyze={vi.fn()} />);

    expect(screen.getByRole("radio", { name: /100개/ })).toBeChecked();
  });

  it("allows selecting 100, 200, and 300 comment limits", async () => {
    const user = userEvent.setup();

    render(<AnalyzerForm youtubeApiKeyReady onAnalyze={vi.fn()} />);

    await user.click(screen.getByRole("radio", { name: /200개/ }));
    expect(screen.getByRole("radio", { name: /200개/ })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: /300개/ }));
    expect(screen.getByRole("radio", { name: /300개/ })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: /100개/ }));
    expect(screen.getByRole("radio", { name: /100개/ })).toBeChecked();
  });

  it("disables analysis when the YouTube API key is missing", () => {
    render(<AnalyzerForm youtubeApiKeyReady={false} onAnalyze={vi.fn()} />);

    expect(screen.getByRole("button", { name: /분석 시작/ })).toBeDisabled();
    expect(screen.getByText(/NEXT_PUBLIC_YOUTUBE_API_KEY/)).toBeInTheDocument();
  });
});
