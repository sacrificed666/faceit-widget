import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "./sitemap";

describe("sitemap", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lists every page in every language with links to the others", () => {
    vi.stubEnv("SITE_URL", "https://widget.example");
    const entries = sitemap();
    expect(entries).toHaveLength(30);
    expect(entries.slice(0, 4).map((entry) => entry.url)).toEqual([
      "https://widget.example/en",
      "https://widget.example/en/team",
      "https://widget.example/en/chat",
      "https://widget.example/uk",
    ]);
    expect(entries[0]?.alternates?.languages).toMatchObject({
      uk: "https://widget.example/uk",
      "x-default": "https://widget.example/",
    });
    expect(entries[1]?.alternates?.languages).toMatchObject({
      uk: "https://widget.example/uk/team",
      "x-default": "https://widget.example/team",
    });
  });
});
