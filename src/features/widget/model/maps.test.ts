import { describe, expect, it } from "vitest";

import { mapName } from "./maps";

describe("mapName", () => {
  it("names the maps of the pool and tidies the rest", () => {
    expect(mapName("de_dust2")).toBe("Dust II");
    expect(mapName("de_mirage")).toBe("Mirage");
    expect(mapName("de_new_city")).toBe("New City");
    expect(mapName("")).toBe("");
  });
});
