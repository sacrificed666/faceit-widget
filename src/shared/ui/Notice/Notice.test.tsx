import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Notice from "./Notice";

describe("Notice", () => {
  it("announces warnings politely", () => {
    render(
      <Notice tone="warning" title="FACEIT is not answering">
        Try again in a moment.
      </Notice>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("FACEIT is not answering");
    expect(screen.getByRole("status")).toHaveTextContent("Try again in a moment.");
  });

  it("keeps information quiet", () => {
    render(<Notice title="Almost ready" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("Almost ready")).toBeInTheDocument();
  });
});
