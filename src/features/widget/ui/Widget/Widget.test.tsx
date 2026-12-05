import { act, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "@/test/render";

import { SAMPLE_SESSION, SAMPLE_SNAPSHOT } from "../../model/sample";
import type { SessionRecord } from "../../model/session";
import { DEFAULT_SETTINGS, type WidgetSettings } from "../../model/settings";
import { pickWidgetMessages, widgetText } from "../../model/text";
import { buildView } from "../../model/view";
import Widget from "./Widget";

// Draws the sample player with some settings in a language
const draw = (
  settings: Partial<WidgetSettings> = {},
  locale: "en" | "uk" = "en",
  session: SessionRecord = SAMPLE_SESSION,
) => {
  const full = { ...DEFAULT_SETTINGS, ...settings };
  const text = widgetText(locale, pickWidgetMessages(CATALOG[locale]));
  return render(<Widget view={buildView(SAMPLE_SNAPSHOT, full, session)} settings={full} text={text} />);
};

describe("Widget layouts", () => {
  it.each(["card", "column", "tile", "bar", "badge", "pill", "chips", "line"] as const)(
    "draws the %s layout",
    (layout) => {
      draw({ layout, form: "letters", labels: "beside", font: "russo", fill: "glass", shadow: "glow" });
      const widget = screen.getByRole("article");
      expect(widget.className).toContain(layout);
      expect(widget).toHaveTextContent("1,684");
    },
  );

  it("draws the tile with its places on top and the line as plain words", () => {
    const { unmount } = draw({ layout: "tile", parts: ["avatar", "name", "rank", "progress", "session", "recent"] });
    expect(screen.getByRole("article")).toHaveTextContent("#15,204 EU");
    expect(screen.getByRole("article")).not.toHaveTextContent("K/D");
    unmount();
    draw({ layout: "line", labels: "above", parts: ["name", "session", "last", "stats"] });
    const line = screen.getByRole("article");
    expect(line).toHaveTextContent("K/D");
    expect(line.querySelector("dl")?.className).toMatch(/labels-beside/u);
    expect(line.querySelector("[class*='avatar']")).toBeNull();
  });

  it("draws the level as a ring, a plate or a disc and the progress as steps", () => {
    const { container, unmount } = draw({ mark: "plate", meter: "steps", parts: ["progress"] });
    expect(container.querySelector("rect[rx='6']")).not.toBeNull();
    expect(container.querySelector("[class*='steps']")?.children).toHaveLength(10);
    unmount();
    const solid = draw({ mark: "solid", parts: [] });
    expect(solid.container.querySelector("circle[fill='#ff6309']")).not.toBeNull();
  });

  it("writes figures at once without counting and wears its flags", () => {
    draw({ effects: ["caps", "lines"], form: "dots", density: "compact", figure: "huge", shape: "square" });
    const widget = screen.getByRole("article");
    expect(widget.className).toMatch(/caps/u);
    expect(widget.className).toMatch(/lines/u);
    expect(widget.style.getPropertyValue("--w-space")).toBe("0.72");
    expect(widget.style.getPropertyValue("--w-figure")).toBe("1.5");
    expect(widget.style.getPropertyValue("--w-shape")).toBe("8%");
    expect(widget.querySelector("ol")?.className).toMatch(/form-dots/u);
    expect(widget).toHaveTextContent("1,684");
  });

  it("paints wins and losses in colours of its own", () => {
    draw({ good: "00ff00", bad: "ff00ff", pattern: "carbon", border: "side", shadow: "hard" });
    const widget = screen.getByRole("article");
    expect(widget.style.getPropertyValue("--w-good")).toBe("#00ff00");
    expect(widget.style.getPropertyValue("--w-bad")).toBe("#ff00ff");
    expect(widget.className).toMatch(/pattern-carbon/u);
    expect(widget.className).toMatch(/border-side/u);
  });

  it("shows a Challenger and the place in the country", () => {
    const text = widgetText("en", pickWidgetMessages(CATALOG.en));
    const view = buildView({ ...SAMPLE_SNAPSHOT, elo: 3200, level: 10, ranking: 7 }, DEFAULT_SETTINGS, SAMPLE_SESSION);
    render(<Widget view={view} settings={DEFAULT_SETTINGS} text={text} />);
    expect(screen.getByText("#7 EU").className).toMatch(/challenger/u);
    expect(screen.getByRole("article")).toHaveTextContent("#312");
  });

  it("turns the pages of the stats", () => {
    vi.useFakeTimers();
    draw({ stats: ["kd", "adr", "hs", "wr", "rating", "kills"], rotate: 5 });
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["K/D", "ADR", "HS", "Win rate"]);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["Rating", "Kills"]);
    vi.useRealTimers();
  });

  it("writes the results as W and L and paints its own colours", () => {
    draw({ form: "letters", surface: "101820", ink: "fafafa", fill: "none" });
    const widget = screen.getByRole("article");
    expect(within(widget).getByRole("list", { name: "Last results" })).toHaveTextContent(/^(?:WWin|LLoss){5}$/u);
    expect(widget.style.getPropertyValue("--w-rgb")).toBe("16 24 32");
    expect(widget.style.getPropertyValue("--w-ink")).toBe("#fafafa");
    expect(widget.style.getPropertyValue("--opacity")).toBe("0");
  });
});

describe("Widget", () => {
  it("shows every part of the card", () => {
    draw();
    const widget = screen.getByRole("article", { name: "FACEIT widget" });
    expect(widget).toHaveTextContent("nickname");
    expect(widget).toHaveTextContent("1,684ELO");
    expect(within(widget).getByText("+32")).toBeInTheDocument();
    expect(widget).toHaveTextContent("ELO change this session: +32");
    expect(widget).toHaveTextContent("#15,204 EU");
    expect(widget).toHaveTextContent("67 to level 9");
    expect(widget).toHaveTextContent("3 wins");
    expect(widget).toHaveTextContent("1 loss");
    expect(within(widget).getByRole("list", { name: "Last results" }).children).toHaveLength(5);
    expect(
      within(widget)
        .getAllByRole("term")
        .map((term) => term.textContent),
    ).toEqual(["K/D", "ADR", "HS", "Win rate"]);
    expect(within(widget).getByRole("img", { name: "Ukraine" })).toHaveAttribute("src", "/flags/UA");
    expect(widget).toHaveTextContent("Level 8");
  });

  it("leaves out the parts that are switched off", () => {
    draw({ parts: ["name"] });
    const widget = screen.getByRole("article");
    expect(widget).not.toHaveTextContent("wins");
    expect(widget).not.toHaveTextContent("#15,204");
    expect(widget).not.toHaveTextContent("to level");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.queryByRole("term")).not.toBeInTheDocument();
  });

  it("keeps the badge to the level, the ELO and the session", () => {
    draw({ layout: "badge" });
    const widget = screen.getByRole("article");
    expect(widget).toHaveTextContent("3 wins");
    expect(widget).toHaveTextContent("nickname");
    expect(screen.queryByRole("term")).not.toBeInTheDocument();
    expect(widget).not.toHaveTextContent("#15,204");
  });

  it("speaks Ukrainian with its plurals and numbers", () => {
    draw({}, "uk", { change: -18, wins: 5, losses: 2, rankChange: null, trend: [] });
    const widget = screen.getByRole("article", { name: "Віджет FACEIT" });
    expect(widget).toHaveAttribute("lang", "uk");
    expect(widget).toHaveTextContent("5 перемог");
    expect(widget).toHaveTextContent("2 поразки");
    expect(widget).toHaveTextContent("−18");
    expect(widget).toHaveTextContent(/№ 15\s204 EU/u);
  });

  it("marks an even session as neither up nor down", () => {
    draw({}, "en", { change: 0, wins: 0, losses: 0, rankChange: 0, trend: [] });
    expect(screen.getAllByText("±0").length).toBeGreaterThan(0);
    expect(screen.getByRole("article")).toHaveTextContent("0 wins");
  });

  it("paints the accent and lets a thin background shadow the words", () => {
    draw({ accent: "22c55e", opacity: 20, theme: "light", scale: 150, radius: 8 });
    const widget = screen.getByRole("article");
    expect(widget.style.getPropertyValue("--accent")).toBe("#22c55e");
    expect(widget.style.getPropertyValue("--opacity")).toBe("0.2");
    expect(widget.style.getPropertyValue("--scale")).toBe("1.5");
    expect(widget.style.getPropertyValue("--radius")).toBe("0.5em");
    expect(widget.className).toMatch(/thin/u);
    expect(widget.className).toMatch(/light/u);
  });

  it("draws the goal, the session chart, the places won and the best map", () => {
    const { unmount } = draw({
      parts: ["name", "rank", "goal", "session", "trend", "stats"],
      stats: ["kd", "map"],
      goal: 2000,
    });
    const widget = screen.getByRole("article");
    expect(widget).toHaveTextContent("Goal 2,000");
    expect(widget).toHaveTextContent("316 to go");
    expect(screen.getByRole("img", { name: "ELO this session: 1,652 to 1,684" })).toBeInTheDocument();
    expect(screen.getByTitle("Places this session: +4")).toBeInTheDocument();
    expect(widget).toHaveTextContent("Best map");
    unmount();
    draw({ layout: "line", parts: ["goal", "session", "trend"], goal: 1500 }, "en", {
      ...SAMPLE_SESSION,
      rankChange: -3,
      trend: [1700, 1684],
    });
    expect(screen.getByRole("article")).toHaveTextContent("reached");
    expect(screen.getByRole("img", { name: /^ELO this session/u }).getAttribute("class")).toMatch(/falling/u);
  });

  it("draws a quiet flat chart before the ELO moves and lays a result card over itself", () => {
    const full = { ...DEFAULT_SETTINGS, parts: ["session", "trend"] as const };
    const text = widgetText("en", pickWidgetMessages(CATALOG.en));
    const view = buildView(SAMPLE_SNAPSHOT, full, { ...SAMPLE_SESSION, trend: [1684] });
    const result = { id: "r1", won: false, change: -21, map: "de_ancient", score: "9:13", kad: "14/3/17" };
    const { container, rerender } = render(<Widget view={view} settings={full} text={text} result={result} />);
    const flat = screen.getByRole("img", { name: "ELO this session: 1,684 to 1,684" });
    expect(flat.getAttribute("class")).toMatch(/steady/u);
    expect(flat.querySelector("polygon")).toBeNull();
    expect(screen.getByText(/21 ELO$/u).closest("output")).toHaveTextContent(/Loss.*Ancient.*9:13.*14\/3\/17/u);
    rerender(<Widget view={view} settings={full} text={text} result={{ ...result, change: 0 }} />);
    expect(screen.queryByText(/21 ELO$/u)).toBeNull();
    expect(container.querySelector("output")).toHaveTextContent(/^Loss/u);
    rerender(<Widget view={view} settings={{ ...full, effects: [] }} text={text} result={result} />);
    expect(container.querySelector("output")).toBeNull();
  });

  it("says when the top level is reached and carries a notice", () => {
    const text = widgetText("en", pickWidgetMessages(CATALOG.en));
    const view = buildView({ ...SAMPLE_SNAPSHOT, elo: 2300, level: 10, ranking: null }, DEFAULT_SETTINGS, null);
    render(<Widget view={view} settings={DEFAULT_SETTINGS} text={text} notice="New session" />);
    expect(screen.getByRole("article")).toHaveTextContent("299 above level 10");
    expect(screen.getByText("New session")).toBeInTheDocument();
    expect(screen.getByRole("article")).not.toHaveTextContent("wins");
  });
});
