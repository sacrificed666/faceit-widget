import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { pickWidgetMessages, widgetText } from "@/features/widget/model/text";
import { CATALOG } from "@/test/render";

import { DEFAULT_TEAM, sampleTeam, teamView, type TeamSettings } from "../../model/team";
import TeamWidget from "./TeamWidget";

const LATEST = SAMPLE_SNAPSHOT.matches[0]?.finishedAt ?? 0;

// Draws the sample team with some settings in a language
const draw = (change: Partial<TeamSettings> = {}, locale: "en" | "uk" = "en") => {
  const team = { ...DEFAULT_TEAM, ...change };
  const text = widgetText(locale, pickWidgetMessages(CATALOG[locale]));
  return render(<TeamWidget view={teamView(sampleTeam(SAMPLE_SNAPSHOT), team, LATEST)} team={team} text={text} />);
};

describe("TeamWidget", () => {
  it("draws the team as a scoreboard with named columns and the average on top", () => {
    draw({ look: { ...DEFAULT_TEAM.look, label: "Stack" } });
    const widget = screen.getByRole("article", { name: "FACEIT team" });
    expect(widget).toHaveTextContent("Stack");
    expect(widget).toHaveTextContent("Team average");
    expect(widget).toHaveTextContent("1,715");
    const rows = screen.getAllByRole("row");
    expect(
      within(rows[0] ?? widget)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["Player", "ELO", "K/D", "ADR", "Today", "Form"]);
    expect(rows[1]).toHaveTextContent("teammate");
    expect(screen.getAllByRole("list", { name: "Last results" })).toHaveLength(3);
  });

  it("leaves out the average while the team has one player", () => {
    const team = { ...DEFAULT_TEAM };
    const text = widgetText("en", pickWidgetMessages(CATALOG.en));
    render(<TeamWidget view={teamView([SAMPLE_SNAPSHOT], team, LATEST)} team={team} text={text} />);
    expect(screen.getByRole("article", { name: "FACEIT team" })).not.toHaveTextContent("Team average");
  });

  it("draws cards and compact lines, each with only the parts asked for", () => {
    const { unmount } = draw({ layout: "row", parts: ["stats", "rank", "flag"] });
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText("K/D")).toHaveLength(3);
    expect(screen.getAllByText("#15,204 EU").length).toBeGreaterThan(0);
    expect(screen.queryByText("Team average")).not.toBeInTheDocument();
    unmount();
    draw({ layout: "compact", parts: ["today"] }, "uk");
    const widget = screen.getByRole("article", { name: "Команда FACEIT" });
    expect(widget).toHaveTextContent("teammate");
    expect(within(widget).queryByText("K/D")).not.toBeInTheDocument();
    expect(widget).toHaveTextContent(/Сьогодні: \d+ (перемог|перемоги|перемога)/u);
  });

  it("leaves out every optional column of the table", () => {
    draw({ parts: [] });
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Player", "ELO"]);
  });
});
