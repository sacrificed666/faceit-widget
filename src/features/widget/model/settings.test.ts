import { describe, expect, it } from "vitest";

import {
  accentOf,
  channels,
  DEFAULT_SETTINGS,
  hasEffect,
  parseAccent,
  parseLabel,
  readSettings,
  readWidgetLink,
  shows,
  toggleEffect,
  widgetHref,
  writeSettings,
  type WidgetSettings,
} from "./settings";

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-7f6e5d4c3b2a";

describe("readSettings", () => {
  it("uses the defaults for an empty link", () => {
    expect(readSettings(new URLSearchParams())).toEqual(DEFAULT_SETTINGS);
  });

  it("reads every setting", () => {
    const params = new URLSearchParams(
      "layout=line&theme=light&fill=tinted&pattern=carbon&opacity=42&border=side&shadow=hard&radius=7&density=roomy" +
        "&scale=133&font=pixel&figure=huge&align=right&accent=%2322C55E&surface=101010&ink=FAFAFA&good=00FF00&bad=%23aa0000" +
        "&shape=square&mark=plate&meter=steps&labels=beside&form=dots&entrance=drop&rotate=10" +
        "&fx=pulse,tint,caps,result&show=stats,name,trend,goal,country&stats=streak,kd,kd,nope,map&window=50&recent=10" +
        "&count=today&gap=8&label=%21elo&goal=2750.4",
    );
    expect(readSettings(params)).toEqual({
      layout: "line",
      theme: "light",
      fill: "tinted",
      pattern: "carbon",
      opacity: 40,
      border: "side",
      shadow: "hard",
      radius: 8,
      density: "roomy",
      scale: 135,
      font: "pixel",
      figure: "huge",
      align: "right",
      accent: "22c55e",
      surface: "101010",
      ink: "fafafa",
      good: "00ff00",
      bad: "aa0000",
      shape: "square",
      mark: "plate",
      meter: "steps",
      labels: "beside",
      form: "dots",
      entrance: "drop",
      rotate: 10,
      effects: ["tint", "pulse", "caps", "result"],
      label: "!elo",
      goal: 2750,
      parts: ["name", "country", "goal", "trend", "stats"],
      stats: ["streak", "kd", "map"],
      window: 50,
      recent: 10,
      count: "today",
      gap: 8,
    });
  });

  it("falls back on broken values and keeps at most six stats", () => {
    const params = new URLSearchParams(
      "layout=huge&theme=neon&fill=fog&pattern=moire&opacity=900&radius=-4&density=x&scale=999&font=comic" +
        "&figure=tiny&align=up&surface=red&ink=x&good=green&bad=&shape=star&mark=flag&meter=pie" +
        "&labels=under&form=stars&entrance=pop&rotate=7&recent=4&count=week&gap=3&window=7" +
        "&stats=kd,adr,hs,wr,kr,kills,rating,mvps&show=&fx=",
    );
    expect(readSettings(params)).toEqual({
      ...DEFAULT_SETTINGS,
      opacity: 100,
      radius: 0,
      scale: 200,
      stats: ["kd", "adr", "hs", "wr", "kr", "kills"],
      parts: [],
      effects: [],
    });
  });

  it("reads back what it writes", () => {
    const settings: WidgetSettings = {
      ...DEFAULT_SETTINGS,
      layout: "pill",
      accent: "ff5500",
      surface: "0a0f14",
      parts: ["session"],
      effects: ["tint"],
      label: "twitch.tv/anna",
    };
    expect(readSettings(writeSettings(settings))).toEqual(settings);
    expect(writeSettings(DEFAULT_SETTINGS).has("label")).toBe(false);
  });
});

describe("toggleEffect", () => {
  it("turns an effect on once and off again, keeping the others", () => {
    const on = toggleEffect({ ...DEFAULT_SETTINGS, effects: ["pulse"] }, "tint", true);
    expect(on).toEqual(["pulse", "tint"]);
    expect(toggleEffect({ ...DEFAULT_SETTINGS, effects: on }, "tint", true)).toEqual(["pulse", "tint"]);
    expect(toggleEffect({ ...DEFAULT_SETTINGS, effects: on }, "pulse", false)).toEqual(["tint"]);
  });
});

describe("parseAccent", () => {
  it("takes the level colour or six hex digits", () => {
    expect(parseAccent("level")).toBe("level");
    expect(parseAccent(" #FF5500 ")).toBe("ff5500");
    expect(parseAccent("fff")).toBe("level");
    expect(parseAccent(null)).toBe("level");
  });
});

describe("parseLabel", () => {
  it("keeps a short, clean title", () => {
    expect(parseLabel("  !elo   on  stream ")).toBe("!elo on stream");
    expect(parseLabel("<b>bold</b>\u0007")).toBe("bbold/b");
    expect(parseLabel("x".repeat(40))).toHaveLength(24);
    expect(parseLabel("😀".repeat(30))).toBe("😀".repeat(24));
    expect(parseLabel(null)).toBe("");
  });
});

describe("widgetHref", () => {
  it("names the player, the language and every setting with readable commas", () => {
    expect(widgetHref("https://widget.example", "uk", ID, DEFAULT_SETTINGS)).toBe(
      `https://widget.example/overlay/uk?player=${ID}&layout=card&theme=dark&fill=gradient&pattern=none&opacity=85` +
        "&border=subtle&shadow=soft&radius=18&density=normal&scale=100&font=montserrat&figure=normal&align=left" +
        "&accent=level&surface=auto&ink=auto&good=auto&bad=auto&shape=circle&mark=ring&meter=bar&labels=above" +
        "&form=bars&entrance=rise&rotate=0&fx=pulse,count,caps,lines,result" +
        "&show=avatar,name,rank,country,progress,session,recent,stats&stats=kd,adr,hs,wr&window=20&recent=5" +
        "&count=stream&gap=2&goal=3000",
    );
  });
});

describe("readWidgetLink", () => {
  it("reads the language, the player and the look of a link", () => {
    const link = readWidgetLink(`${widgetHref("https://w.example", "pl", ID, { ...DEFAULT_SETTINGS, scale: 150 })} `);
    expect(link).toEqual({ locale: "pl", playerId: ID, settings: { ...DEFAULT_SETTINGS, scale: 150 } });
  });

  it("refuses anything else", () => {
    for (const href of [
      "",
      "not a link",
      "https://w.example/en?player=x",
      `https://w.example/overlay/ru?player=${ID}`,
    ]) {
      expect(readWidgetLink(href)).toBeNull();
    }
    expect(readWidgetLink("https://w.example/overlay/en?player=nope")).toBeNull();
  });
});

describe("colours", () => {
  it("follows the level or keeps its own accent", () => {
    expect(accentOf(DEFAULT_SETTINGS, 9)).toBe("#ff6309");
    expect(accentOf({ accent: "22c55e" }, 9)).toBe("#22c55e");
  });

  it("splits a hex colour into channels", () => {
    expect(channels("0a0f14")).toBe("10 15 20");
  });
});

describe("shows", () => {
  it("keeps the badge and the pill to the parts they have room for", () => {
    const badge = { ...DEFAULT_SETTINGS, layout: "badge" as const };
    expect(shows(badge, "session")).toBe(true);
    expect(shows(badge, "stats")).toBe(false);
    expect(shows({ ...DEFAULT_SETTINGS, layout: "pill" }, "country")).toBe(true);
    expect(shows({ ...DEFAULT_SETTINGS, parts: ["name"] }, "stats")).toBe(false);
    expect(shows({ ...DEFAULT_SETTINGS, layout: "chips" }, "recent")).toBe(true);
  });

  it("tells which effects are on", () => {
    expect(hasEffect(DEFAULT_SETTINGS, "pulse")).toBe(true);
    expect(hasEffect(DEFAULT_SETTINGS, "tint")).toBe(false);
  });
});
