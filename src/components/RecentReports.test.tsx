import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import { RecentReports } from "./RecentReports";
import { makeStoredReport } from "./test-utils";

describe("RecentReports", () => {
  it("calls the restore handler when a recent report is clicked", async () => {
    const user = userEvent.setup();
    const onRestore = vi.fn();
    const report = makeStoredReport({ id: "recent-1", videoId: "dQw4w9WgXcQ" });

    render(<RecentReports reports={[report]} onRestore={onRestore} />);

    await user.click(screen.getByRole("button", { name: /dQw4w9WgXcQ/ }));

    expect(onRestore).toHaveBeenCalledWith(report);
  });
});
