import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import IntentLink from "./IntentLink";

const prefetch = vi.hoisted(() => vi.fn<(href: string) => void>());

vi.mock("next/navigation", () => ({ useRouter: () => ({ prefetch }) }));

describe("IntentLink", () => {
  it("loads its page once a pointer or the focus reaches it", () => {
    const onFocus = vi.fn<() => void>();
    render(
      <IntentLink href="/en/team" onFocus={onFocus}>
        Team
      </IntentLink>,
    );
    const link = screen.getByRole("link", { name: "Team" });
    expect(link).toHaveAttribute("href", "/en/team");
    expect(prefetch).not.toHaveBeenCalled();
    fireEvent.pointerEnter(link);
    expect(prefetch).toHaveBeenCalledWith("/en/team");
    fireEvent.focus(link);
    expect(prefetch).toHaveBeenCalledTimes(2);
    expect(onFocus).toHaveBeenCalledOnce();
  });
});
