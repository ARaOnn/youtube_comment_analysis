import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import { ErrorRecovery } from "./ErrorRecovery";

describe("ErrorRecovery", () => {
  it("renders recovery actions for the current error", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onEditUrl = vi.fn();
    const onUseFallback = vi.fn();
    const onCheckSettings = vi.fn();

    render(
      <ErrorRecovery
        error={{
          code: "LM_STUDIO_UNAVAILABLE",
          message: {
            problem: "LM Studio 연결 확인이 필요합니다.",
            reason: "로컬 서버가 실행 중인지 확인해야 합니다.",
            nextActions: ["LM Studio 서버 실행", "기본 분석 보기"],
          },
        }}
        onRetry={onRetry}
        onEditUrl={onEditUrl}
        onUseFallback={onUseFallback}
        onCheckSettings={onCheckSettings}
      />,
    );

    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    await user.click(screen.getByRole("button", { name: "URL 수정" }));
    await user.click(screen.getByRole("button", { name: "기본 분석 보기" }));
    await user.click(screen.getByRole("button", { name: "설정 확인" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onEditUrl).toHaveBeenCalledTimes(1);
    expect(onUseFallback).toHaveBeenCalledTimes(1);
    expect(onCheckSettings).toHaveBeenCalledTimes(1);
  });
});
