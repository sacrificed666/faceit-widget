import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/root-params", () => ({ locale: async () => "en" }));

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const NEW = "0b7d1c2e-5a4f-4e3b-9c8d-000000000003";
const GONE = "0b7d1c2e-5a4f-4e3b-9c8d-000000000009";

// Asks the route for a command of a player
const ask = (query: string) => GET(new Request(`https://widget.example/api/chat?${query}`));

describe("GET /api/chat", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("answers in words for a bot, a problem included", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi.fn<(url: string) => Promise<Response>>().mockImplementation(async (url) => {
        if (url.includes(GONE)) return new Response(null, { status: 404 });
        if (url.includes(NEW)) return Response.json({ player_id: NEW, nickname: "fresh", games: {} });
        if (url.includes("/rankings/")) return Response.json({ position: 812 });
        if (url.includes("/games/cs2/stats")) return Response.json({ items: [] });
        return Response.json({
          player_id: ANNA,
          nickname: "anna",
          games: { cs2: { region: "EU", faceit_elo: 2450, skill_level: 10 } },
        });
      }),
    );
    const found = await ask(`player=${ANNA}&kind=rank`);
    expect(found.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(await found.text()).toMatch(/^anna: 2,450 ELO, level 10 · #812 EU/u);
    expect(await (await ask(`player=${NEW}`)).text()).toBe("This player has not played CS2 on FACEIT yet");
    expect(await (await ask(`player=${GONE}&lang=uk`)).text()).toBe("FACEIT не знає цього гравця");
    expect(await (await ask("player=nope")).text()).toBe("FACEIT does not know this player");
  });

  it("says when FACEIT is not answering", async () => {
    vi.stubEnv("FACEIT_API_KEY", "secret");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new Error("down")));
    const response = await ask(`player=${ANNA}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe("FACEIT is not answering, try again in a minute");
  });
});
