import { describe, expect, it } from "vitest";

import { BOT_IDS, BOTS, chatUrl, cleanCommand, parseCommand } from "./commands";

describe("chat commands", () => {
  it("keeps one mark and the letters, digits and underscores of a name", () => {
    expect(cleanCommand("elo")).toBe("!elo");
    expect(cleanCommand("!!my elo-2")).toBe("!myelo2");
    expect(cleanCommand("!ело_тест")).toBe("!ело_тест");
    expect(cleanCommand("!!!")).toBe("");
    expect(cleanCommand("x".repeat(40))).toHaveLength(24);
    expect(parseCommand("  ", "last")).toBe("!last");
    expect(parseCommand(7, "rank")).toBe("!rank");
  });

  it("writes the line each bot needs and the address it reads", () => {
    const url = chatUrl("https://widget.example", { player: "p1", language: "uk", zone: "Europe/Kyiv", kind: "today" });
    expect(url).toBe("https://widget.example/api/chat?player=p1&lang=uk&tz=Europe%2FKyiv&kind=today");
    expect(chatUrl("", { player: "p1", language: "en", zone: "UTC", kind: "elo" })).toBe(
      "/api/chat?player=p1&lang=en&tz=UTC",
    );
    expect(BOT_IDS.map((bot) => BOTS[bot].line("!elo", "URL"))).toEqual([
      "!addcom !elo $(urlfetch URL)",
      "!cmd add !elo ${customapi.URL}",
      "!addcmd !elo $(customapi URL)",
      "!addcommand !elo {readapi.URL}",
    ]);
  });
});
