import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));

describe("GET /healthz/faceit", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is ok when FACEIT takes the key", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(Response.json({ game_id: "cs2" })));
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("is down without a key or with a rejected one", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("FACEIT_API_KEY", "");
    expect(await (await GET()).json()).toEqual({ status: "down", error: "setup" });
    vi.stubEnv("FACEIT_API_KEY", "wrong");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 })));
    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ status: "down", error: "unauthorized" });
  });
});
