import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { renderWithI18n } from "@/test/render";

import ChatBuilder from "./ChatBuilder";

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const PROFILE = { id: ID, nickname: "anna", avatar: null, country: "ua", elo: 2450, level: 10, region: "EU" };

// Answers like the server: the profile, the numbers and a line for each command
const server = vi.fn<(url: string) => Promise<Response>>(async (url) => {
  if (url.startsWith("/api/players?nickname=anna")) return Response.json(PROFILE);
  if (url === `/api/players/${ID}`) return Response.json({ ...SAMPLE_SNAPSHOT, ...PROFILE, ranking: 812 });
  if (url.startsWith("/api/chat?")) {
    const kind = new URL(url, "https://widget.example").searchParams.get("kind") ?? "elo";
    return new Response(`answer to ${kind}`);
  }
  return Response.json({ error: "missing" }, { status: 404 });
});

// The value of a text field by its name
const valueOf = (name: string) => {
  const field = screen.getByRole("textbox", { name });
  return field instanceof HTMLInputElement ? field.value : "";
};

describe("ChatBuilder", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", server);
  });

  it("asks for a profile, then gives a line and the answer for every command", async () => {
    const user = userEvent.setup();
    renderWithI18n(<ChatBuilder />);
    expect(screen.getByText("Find your FACEIT profile first: the commands are made for it.")).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "FACEIT nickname" }), "anna");
    expect(await screen.findByText("answer to elo", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(await screen.findByText("answer to rank")).toBeInTheDocument();
    expect(valueOf("Line to send for command 1")).toMatch(
      new RegExp(`^!addcom !elo \\$\\(urlfetch http://localhost:3000/api/chat\\?player=${ID}&lang=en&tz=`, "u"),
    );
    expect(valueOf("Line to send for command 2")).toMatch(/^!addcom !today .*&kind=today\)$/u);
    expect(screen.getByText(/Today counts from midnight in /u)).toBeInTheDocument();
  });

  it("renames a command, changes the bot and the language, and copies a line", async () => {
    const user = userEvent.setup();
    renderWithI18n(<ChatBuilder />);
    await user.type(screen.getByRole("searchbox", { name: "FACEIT nickname" }), "anna");
    await screen.findByText("answer to elo", {}, { timeout: 3000 });
    const name = screen.getByRole("textbox", { name: "Name of command 1" });
    await user.clear(name);
    await user.type(name, "my faceit");
    expect(valueOf("Line to send for command 1")).toMatch(/^!addcom !myfaceit /u);
    await user.clear(name);
    await user.tab();
    expect(valueOf("Name of command 1")).toBe("!elo");

    await user.click(screen.getByRole("button", { name: "Bot Nightbot" }));
    await user.click(screen.getByRole("option", { name: "StreamElements" }));
    expect(valueOf("Line to send for command 3")).toMatch(/^!cmd add !last \$\{customapi\./u);
    await user.click(screen.getByRole("button", { name: /^Language of the answers/u }));
    await user.click(screen.getByRole("option", { name: "Українська" }));
    expect(valueOf("Line to send for command 3")).toContain("&lang=uk&");

    const copies = within(screen.getByRole("region", { name: "Commands" })).getAllByRole("button", { name: "Copy" });
    await user.click(copies[0] ?? document.body);
    expect(await navigator.clipboard.readText()).toMatch(/^!cmd add !elo /u);
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("denied"));
    await user.click(copies[1] ?? document.body);
    expect(await screen.findAllByText("Copying did not work. Select the link and copy it by hand.")).not.toHaveLength(
      0,
    );
  });

  it("keeps a whole line while a name is empty and warns about a name taken twice", async () => {
    const user = userEvent.setup();
    renderWithI18n(<ChatBuilder />);
    await user.type(screen.getByRole("searchbox", { name: "FACEIT nickname" }), "anna");
    await screen.findByText("answer to elo", {}, { timeout: 3000 });
    const first = screen.getByRole("textbox", { name: "Name of command 1" });
    await user.clear(first);
    expect(valueOf("Line to send for command 1")).toMatch(/^!addcom !elo \$/u);
    await user.type(first, "Today");
    const second = screen.getByRole("textbox", { name: "Name of command 2" });
    expect(first).toHaveAttribute("aria-invalid", "true");
    expect(second).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Another command is already called !Today.")).toBeInTheDocument();
    expect(screen.getByText("Another command is already called !today.")).toBeInTheDocument();
    await user.clear(first);
    await user.type(first, "elo");
    expect(first).not.toHaveAttribute("aria-invalid");
    expect(second).not.toHaveAttribute("aria-invalid");
  });
});
