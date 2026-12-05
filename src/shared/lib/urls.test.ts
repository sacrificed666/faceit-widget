import { describe, expect, it } from "vitest";

import { faceitProfileUrl, flagUrl, homePath, overlayPath } from "./urls";

describe("urls", () => {
  it("builds the addresses of the app", () => {
    expect(homePath("uk")).toBe("/uk");
    expect(overlayPath("de")).toBe("/overlay/de");
    expect(flagUrl("ua")).toBe("/flags/UA");
  });

  it("escapes nicknames in FACEIT links", () => {
    expect(faceitProfileUrl("dot.ted/x")).toBe("https://www.faceit.com/en/players/dot.ted%2Fx");
  });
});
