import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const GONE = "0b7d1c2e-5a4f-4e3b-9c8d-000000000009";

// Asks the route about a list of players
const load = (players: string) => GET(new Request(`https://widget.example/api/team?players=${players}`));

describe("GET /api/team", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sends every player it finds and names the ones it does not", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi.fn<(url: string) => Promise<Response>>().mockImplementation(async (url) => {
        if (url.includes(GONE)) return new Response(null, { status: 404 });
        if (url.includes("/rankings/")) return Response.json({ position: 812 });
        if (url.includes("/games/cs2/stats")) return Response.json({ items: [] });
        return Response.json({ player_id: ANNA, nickname: "anna", games: { cs2: { region: "EU", faceit_elo: 2450 } } });
      }),
    );
    const response = await load(`${ANNA},${GONE},${ANNA}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=15, stale-while-revalidate=30");
    expect(await response.json()).toMatchObject({
      members: [
        { id: ANNA, snapshot: { nickname: "anna", elo: 2450 } },
        { id: GONE, problem: "missing" },
      ],
    });
  });

  it("refuses a list without a real id and says when the server has no key", async () => {
    expect((await load("nope,..%2F")).status).toBe(400);
    vi.stubEnv("FACEIT_API_KEY", "");
    const response = await load(ANNA);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "setup" });
  });
});
