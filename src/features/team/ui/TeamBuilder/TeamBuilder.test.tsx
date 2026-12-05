import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { pickWidgetMessages } from "@/features/widget/model/text";
import { CATALOG, renderWithI18n } from "@/test/render";

import TeamBuilder from "./TeamBuilder";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const BOHDAN = "0b7d1c2e-5a4f-4e3b-9c8d-000000000002";
const PLAYERS: Readonly<Record<string, { id: string; elo: number }>> = {
  anna: { id: ANNA, elo: 2450 },
  Bohdan: { id: BOHDAN, elo: 1850 },
};
const MESSAGES = { en: pickWidgetMessages(CATALOG.en), pl: pickWidgetMessages(CATALOG.pl) };

// Answers like the server: a profile by nickname and the numbers by id
const server = vi.fn<(url: string) => Promise<Response>>(async (url) => {
  const nickname = new URL(url, "https://widget.example").searchParams.get("nickname") ?? "";
  const player = PLAYERS[nickname];
  if (url.startsWith("/api/players?") && player) {
    return Response.json({
      id: player.id,
      nickname,
      avatar: null,
      country: "ua",
      elo: player.elo,
      level: 10,
      region: "EU",
    });
  }
  const found = Object.entries(PLAYERS).find(([, entry]) => url === `/api/players/${entry.id}`);
  if (found) {
    const [name, entry] = found;
    return Response.json({ ...SAMPLE_SNAPSHOT, id: entry.id, nickname: name, elo: entry.elo, level: 10, region: "EU" });
  }
  return Response.json({ error: "missing" }, { status: 404 });
});

// The team link of the builder
const link = () => {
  const field = screen.queryByRole("textbox", { name: "Link for the browser source" });
  return field instanceof HTMLInputElement ? field.value : "";
};

describe("TeamBuilder", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", server);
  });

  it("shows a sample team until a player is found, then makes the team link", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TeamBuilder widgetMessages={MESSAGES} />);
    expect(screen.getByText("Sample stats")).toBeInTheDocument();
    expect(screen.getByText("Find at least one player first: the link is made for them.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove player 1" })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Player 1" }), "anna");
    const panel = screen.getByRole("complementary", { name: "Players" });
    expect(await within(panel).findByText("2,450", {}, { timeout: 3000 })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add a player" }));
    await user.type(screen.getByRole("searchbox", { name: "Player 2" }), "Bohdan");
    await vi.waitFor(() => expect(link()).toContain(`players=${ANNA},${BOHDAN}&team=list`), { timeout: 3000 });
    expect(screen.getByText("Live stats")).toBeInTheDocument();
    expect(screen.getAllByRole("article", { name: "FACEIT team", hidden: true })[0]).toHaveTextContent("Bohdan");

    await user.type(screen.getByRole("searchbox", { name: "Player 2" }), "x");
    expect(await screen.findByText(/No FACEIT player is called/u, {}, { timeout: 3000 })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove player 2" }));
    expect(link()).toContain(`players=${ANNA}&`);
  });

  it("writes the layout, order, parts, title, look, language and scene into the link", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TeamBuilder widgetMessages={MESSAGES} />);
    await user.type(screen.getByRole("searchbox", { name: "Player 1" }), "anna");
    await vi.waitFor(() => expect(link()).toContain(`players=${ANNA}`), { timeout: 3000 });
    await user.click(within(screen.getByRole("group", { name: "Layout" })).getByText("Cards"));
    await user.click(within(screen.getByRole("group", { name: "Order" })).getByText("As added"));
    await user.click(screen.getByRole("switch", { name: "Flags" }));
    await user.type(screen.getByRole("textbox", { name: "Title" }), "Stack");
    expect(link()).toContain("team=row&cols=average,avatar,form,today,stats&sort=order");
    expect(link()).toContain("label=Stack");

    await user.click(screen.getByRole("tab", { name: "Style" }));
    await user.click(within(screen.getByRole("group", { name: "Kits" })).getByRole("radio", { name: "Neon" }));
    expect(link()).toContain("font=tektur");

    await user.click(screen.getByRole("tab", { name: "Team" }));
    await user.click(screen.getByRole("button", { name: /^Widget language/u }));
    await user.click(screen.getByRole("option", { name: "Polski" }));
    expect(link()).toContain("/overlay/pl/team?");
    await user.click(screen.getByRole("button", { name: /^Scene/u }));
    await user.click(screen.getByRole("option", { name: "Nuke" }));
    expect(screen.getByRole("button", { name: /^Scene/u })).toHaveTextContent("Nuke");
  });

  it("says when a player is in the team twice and keeps them once in the link", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TeamBuilder widgetMessages={MESSAGES} />);
    await user.type(screen.getByRole("searchbox", { name: "Player 1" }), "anna");
    await user.click(screen.getByRole("button", { name: "Add a player" }));
    await user.type(screen.getByRole("searchbox", { name: "Player 2" }), "anna");
    expect(await screen.findByText("anna is already in the team.", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Player 2" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("searchbox", { name: "Player 1" })).not.toHaveAttribute("aria-invalid");
    expect(link()).toContain(`players=${ANNA}&`);
  });

  it("puts the focus in the new field and keeps it in the list after a removal", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TeamBuilder widgetMessages={MESSAGES} />);
    await user.click(screen.getByRole("button", { name: "Add a player" }));
    await vi.waitFor(() => expect(screen.getByRole("searchbox", { name: "Player 2" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "Add a player" }));
    await user.click(screen.getByRole("button", { name: "Remove player 3" }));
    await vi.waitFor(() => expect(screen.getByRole("searchbox", { name: "Player 2" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "Remove player 1" }));
    await vi.waitFor(() => expect(screen.getByRole("searchbox", { name: "Player 1" })).toHaveFocus());
  });

  it("holds five players at most", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TeamBuilder widgetMessages={MESSAGES} />);
    // Opens one more place
    const add = () => user.click(screen.getByRole("button", { name: "Add a player" }));
    await add();
    await add();
    await add();
    await add();
    expect(screen.getAllByRole("searchbox")).toHaveLength(5);
    expect(screen.queryByRole("button", { name: "Add a player" })).not.toBeInTheDocument();
  });
});
