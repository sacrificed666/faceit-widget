import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-7f6e5d4c3b2a";

// Asks the route about a player id
const load = (id: string) =>
  GET(new Request(`https://widget.example/api/players/${id}`), { params: Promise.resolve({ id }) });

describe("GET /api/players/[id]", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sends the profile, the ranking and the matches for a short while", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi.fn<(url: string) => Promise<Response>>().mockImplementation(async (url) => {
        if (url.includes("/rankings/")) return Response.json({ position: 812 });
        if (url.includes("/games/cs2/stats")) return Response.json({ items: [] });
        return Response.json({ player_id: ID, nickname: "anna", games: { cs2: { region: "EU", faceit_elo: 2450 } } });
      }),
    );
    const response = await load(ID.toUpperCase());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=15, stale-while-revalidate=30");
    expect(await response.json()).toMatchObject({ id: ID, ranking: 812, matches: [] });
  });

  it("refuses an id that is not a FACEIT id", async () => {
    expect((await load("..%2Fsecret")).status).toBe(400);
  });

  it("answers 404 for a player that is gone", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 })));
    expect((await load(ID)).status).toBe(404);
  });
});
