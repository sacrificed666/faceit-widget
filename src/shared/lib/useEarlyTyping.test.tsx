import { act, render } from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { useEarlyTyping } from "./useEarlyTyping";

// A controlled field that reports its value
const Field = ({ seen }: { seen: string[] }) => {
  const [value, setValue] = useState("");
  const field = useEarlyTyping(value, (next) => {
    seen.push(next);
    setValue(next);
  });
  return <input ref={field} aria-label="Nickname" value={value} onChange={(event) => setValue(event.target.value)} />;
};

describe("useEarlyTyping", () => {
  it("takes over what was typed before the page was hydrated", async () => {
    const seen: string[] = [];
    const container = document.createElement("div");
    container.innerHTML = renderToString(<Field seen={[]} />);
    document.body.append(container);
    const input = container.querySelector("input");
    if (!input) throw new Error("no field");
    input.value = "ghost";
    await act(async () => {
      render(<Field seen={seen} />, { container, hydrate: true });
    });
    expect(seen).toEqual(["ghost"]);
    expect(input.value).toBe("ghost");
  });

  it("stays quiet when nothing was typed", () => {
    const seen: string[] = [];
    render(<Field seen={seen} />);
    expect(seen).toEqual([]);
  });
});
