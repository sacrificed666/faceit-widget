import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));

// A JSON response from the mocked FACEIT
const respond = (status: number, body: unknown = {}) => Response.json(body, { status });

// Asks the route about a nickname
const lookup = (nickname: string) =>
  GET(new Request(`https://widget.example/api/players?nickname=${encodeURIComponent(nickname)}`));

describe("GET /api/players", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("finds a player and lets a CDN keep the answer for a minute", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          respond(200, { player_id: "id-1", nickname: "anna", games: { cs2: { faceit_elo: 2450, skill_level: 10 } } }),
        ),
    );
    const response = await lookup("anna");
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=60, stale-while-revalidate=300");
    expect(await response.json()).toMatchObject({ id: "id-1", nickname: "anna", elo: 2450 });
  });

  it("answers 404 for an unknown player", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(respond(404)));
    const response = await lookup("ghost");
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ error: "missing" });
  });

  it("refuses broken nicknames without asking FACEIT", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    expect((await lookup("a/b")).status).toBe(400);
    expect((await GET(new Request("https://widget.example/api/players"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says when the server has no key", async () => {
    vi.stubEnv("FACEIT_API_KEY", "");
    const response = await lookup("anna");
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "setup" });
  });
});
