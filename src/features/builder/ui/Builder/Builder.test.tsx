import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { pickWidgetMessages } from "@/features/widget/model/text";
import { CATALOG, renderWithI18n } from "@/test/render";

import Builder from "./Builder";

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const PROFILE = { id: ID, nickname: "anna", avatar: null, country: "ua", elo: 2450, level: 10, region: "EU" };
const MESSAGES = { en: pickWidgetMessages(CATALOG.en), uk: pickWidgetMessages(CATALOG.uk) };

// Answers like the server: a profile by nickname and the numbers by id
const server = vi.fn<(url: string) => Promise<Response>>(async (url) => {
  if (url.startsWith("/api/players?nickname=anna")) return Response.json(PROFILE);
  if (url === `/api/players/${ID}`) {
    return Response.json({ ...SAMPLE_SNAPSHOT, ...PROFILE, ranking: 812, countryRanking: 21 });
  }
  return Response.json({ error: "missing" }, { status: 404 });
});

// Draws the builder in English
const draw = () => {
  const user = userEvent.setup();
  renderWithI18n(<Builder widgetMessages={MESSAGES} />);
  return user;
};

// Draws the builder and finds a player
const findAnna = async () => {
  const user = draw();
  await user.type(screen.getByRole("searchbox", { name: "FACEIT nickname" }), "anna");
  await screen.findByText("Found on FACEIT", {}, { timeout: 3000 });
  return user;
};

// The widget on the stage
const stageWidget = () =>
  within(screen.getByRole("region", { name: "Preview" })).getByRole("article", { name: "FACEIT widget" });

// The widget link of the builder
const link = () => screen.getByRole("textbox", { name: "Link for the browser source" });

// The text of the widget link
const linkValue = () => {
  const field = link();
  return field instanceof HTMLInputElement ? field.value : "";
};

// Whether the link holds a piece of text
const linkHas = (part: string) => linkValue().includes(part);

describe("Builder", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", server);
  });

  it("shows the sample until a player is found and asks for one before the link", () => {
    draw();
    expect(screen.getByText("Sample stats")).toBeInTheDocument();
    expect(stageWidget()).toHaveTextContent("nickname");
    expect(screen.getByText("Find your FACEIT profile first: the link is made for it.")).toBeInTheDocument();
  });

  it("finds a player, previews them live and makes their link with its size", async () => {
    await findAnna();
    expect(screen.getByText("Live stats")).toBeInTheDocument();
    expect(await within(stageWidget()).findByText("#812 EU")).toBeInTheDocument();
    expect(stageWidget()).toHaveTextContent("#21");
    expect(linkHas(`/overlay/en?player=${ID}&layout=card&theme=dark&fill=gradient`)).toBe(true);
    expect(screen.getByText(/× \d+ px$/u)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open widget/u })).toHaveAttribute("target", "_blank");
  });

  it("starts from a preset, then changes the layout and the kit", async () => {
    const user = await findAnna();
    expect(screen.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "ELO pill" }));
    expect(screen.getByRole("button", { name: "ELO pill" })).toHaveAttribute("aria-pressed", "true");
    expect(linkHas("layout=pill&theme=dark&fill=glass")).toBe(true);
    await user.click(within(screen.getByRole("group", { name: "Kind of preset" })).getByText("Text"));
    for (const name of ["Text only", "Caption", "Stats line"]) {
      expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "false");
    }
    expect(screen.queryByRole("button", { name: "Classic" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Content" }));
    const layouts = screen.getByRole("group", { name: "Layout" });
    expect(within(layouts).getAllByRole("radio")).toHaveLength(8);
    await user.click(within(layouts).getByRole("radio", { name: "Bar" }));
    expect(linkHas("layout=bar")).toBe(true);

    await user.click(screen.getByRole("tab", { name: "Style" }));
    await user.click(within(screen.getByRole("group", { name: "Kits" })).getByRole("radio", { name: "Neon" }));
    expect(linkHas("fill=solid&pattern=grid&opacity=90&border=accent&shadow=glow&radius=6")).toBe(true);
    expect(linkHas("font=tektur")).toBe(true);
    expect(stageWidget().style.getPropertyValue("--accent")).toBe("#22c3e6");
    expect(within(screen.getByRole("group", { name: "Kits" })).getByRole("radio", { name: "Neon" })).toBeChecked();
  });

  it("tries a preset on while pointed at, undoes a picked one and shuffles", async () => {
    const user = await findAnna();
    const size = screen.getByText(/× \d+ px$/u).textContent;
    await user.hover(screen.getByRole("button", { name: "Killfeed" }));
    expect(await screen.findByText("Preview: Killfeed")).toBeInTheDocument();
    expect(screen.queryByText("Live stats")).not.toBeInTheDocument();
    expect(screen.getByText(/× \d+ px$/u)).toHaveTextContent(size ?? "");
    expect(linkHas("layout=card")).toBe(true);
    await user.unhover(screen.getByRole("button", { name: "Killfeed" }));
    expect(await screen.findByText("Live stats")).toBeInTheDocument();
    expect(screen.queryByText("Preview: Killfeed")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Killfeed" }));
    expect(linkHas("layout=line")).toBe(true);
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Random preset" }));
    expect(screen.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "Reset the look" }));
    expect(screen.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("button", { name: "Classic" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  it("writes the choices of every tab into the link and remembers them", async () => {
    const user = await findAnna();
    await user.click(screen.getByRole("tab", { name: "Content" }));
    await user.type(screen.getByRole("textbox", { name: "Title" }), "  !elo  now");
    expect(screen.getByText("8/24")).toBeInTheDocument();
    await user.click(screen.getByRole("switch", { name: "Country ranking" }));
    await user.click(within(screen.getByRole("group", { name: "Results look" })).getByText("W and L"));
    await user.click(within(screen.getByRole("group", { name: "Stat labels" })).getByText("Beside"));
    await user.click(screen.getByRole("button", { name: "Move Headshots up" }));
    await user.click(screen.getByRole("button", { name: "Remove K/D ratio" }));
    await user.click(screen.getByRole("button", { name: "Current streak" }));

    await user.click(screen.getByRole("tab", { name: "Style" }));
    await user.click(within(screen.getByRole("group", { name: "Fill" })).getByText("Glass"));
    await user.click(screen.getByRole("button", { name: "Pattern None" }));
    await user.click(screen.getByRole("option", { name: "Dots" }));
    await user.click(screen.getByRole("button", { name: "Edge Fine" }));
    await user.click(screen.getByRole("option", { name: "Side stripe" }));
    fireEvent.change(screen.getByRole("slider", { name: "Corner radius" }), { target: { value: "4" } });
    await user.click(within(screen.getByRole("group", { name: "Spacing" })).getByText("Airy"));
    await user.click(within(screen.getByRole("group", { name: "Avatar" })).getByText("Square"));
    await user.click(within(screen.getByRole("group", { name: "Level" })).getByText("Plate"));
    await user.click(within(screen.getByRole("group", { name: "Progress" })).getByText("Steps"));
    await user.click(within(screen.getByRole("group", { name: "ELO size" })).getByText("Large"));
    fireEvent.change(screen.getByRole("slider", { name: "Size" }), { target: { value: "150" } });
    await user.click(screen.getByRole("radio", { name: /Oswald/u }));
    await user.click(screen.getByRole("radio", { name: "Green" }));
    await user.click(screen.getByRole("switch", { name: "Coloured stats" }));
    await user.click(screen.getByRole("switch", { name: "Capitals" }));
    fireEvent.change(screen.getByLabelText("Background colour"), { target: { value: "#101820" } });
    fireEvent.change(screen.getByLabelText("Loss colour"), { target: { value: "#FF0000" } });

    await user.click(screen.getByRole("tab", { name: "Motion" }));
    await user.click(screen.getByRole("button", { name: "Entrance Rise" }));
    await user.click(screen.getByRole("option", { name: "Drop" }));
    await user.click(within(screen.getByRole("group", { name: "Rotate the stats" })).getByText("10 s"));
    await user.click(screen.getByRole("switch", { name: "Counting figures" }));

    await user.click(screen.getByRole("tab", { name: "Session" }));
    await user.click(within(screen.getByRole("group", { name: "Count from" })).getByText("Today"));
    expect(screen.queryByRole("group", { name: "New session after a break of" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Widget language English" }));
    await user.click(screen.getByRole("option", { name: "Українська" }));

    expect(linkValue()).toBe(
      `http://localhost:3000/overlay/uk?player=${ID}&layout=card&theme=dark&fill=glass&pattern=dots&opacity=85` +
        "&border=side&shadow=soft&radius=4&density=roomy&scale=150&font=oswald&figure=large&align=left&accent=22c55e" +
        "&surface=101820&ink=auto&good=auto&bad=ff0000&shape=square&mark=plate&meter=steps&labels=beside" +
        "&form=letters&entrance=drop&rotate=10&fx=pulse,lines,result,tint&show=avatar,name,rank,progress,session,recent,stats" +
        "&stats=hs,adr,wr,streak&window=20&recent=5&count=today&gap=2&goal=3000&label=%21elo+now",
    );
    expect(localStorage.getItem("faceit-widget/builder")).toContain("font=oswald");

    await user.click(screen.getByRole("button", { name: "Reset the look" }));
    expect(linkHas("/overlay/en?") && linkHas("fill=gradient") && linkHas("font=montserrat")).toBe(true);
  });

  it("refuses a seventh stat with a word why", async () => {
    const user = draw();
    await user.click(screen.getByRole("tab", { name: "Content" }));
    await user.click(screen.getByRole("button", { name: "Current streak" }));
    await user.click(screen.getByRole("button", { name: "Kills, assists and deaths" }));
    await user.click(screen.getByRole("button", { name: "Rating 1.0" }));
    expect(screen.getByText("Six stats are picked. Remove one to pick another.")).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Stats" })).queryByText("Rating 1.0")).not.toBeInTheDocument();
  });

  it("plays matches on the stage and starts over", async () => {
    const user = draw();
    await user.click(screen.getByRole("button", { name: "Win" }));
    await user.click(screen.getByRole("button", { name: "Win" }));
    await user.click(screen.getByRole("button", { name: "Loss" }));
    expect(stageWidget()).toHaveTextContent("5 wins");
    expect(stageWidget()).toHaveTextContent("2 losses");
    expect(stageWidget()).toHaveTextContent("ELO change this session: +57");
    await user.click(screen.getByRole("button", { name: "Start over" }));
    expect(stageWidget()).toHaveTextContent("3 wins");
    await user.click(screen.getByRole("button", { name: "Replay entrance" }));
    expect(stageWidget()).toBeInTheDocument();
  });

  it("loads a link pasted back in", async () => {
    const user = draw();
    await user.click(screen.getByRole("tab", { name: "Session" }));
    await user.click(screen.getByText("Edit a link you already have"));
    const field = screen.getByRole("textbox", { name: "Widget link" });
    await user.type(field, "nonsense");
    expect(screen.getByText("This is not a link of this widget.")).toBeInTheDocument();
    fireEvent.change(field, {
      target: { value: `https://widget.example/overlay/uk?player=${ID}&layout=badge&theme=light&label=hi` },
    });
    expect(await screen.findByText("Found on FACEIT", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "FACEIT nickname" })).toHaveValue("anna");
    expect(linkHas("/overlay/uk?") && linkHas("layout=badge&theme=light")).toBe(true);
    await user.click(screen.getByRole("tab", { name: "Content" }));
    expect(within(screen.getByRole("group", { name: "Layout" })).getByRole("radio", { name: "Badge" })).toBeChecked();
  });

  it("leaves no other player behind when the player of a pasted link is gone", async () => {
    const user = await findAnna();
    await user.click(screen.getByRole("tab", { name: "Session" }));
    await user.click(screen.getByText("Edit a link you already have"));
    const gone = "0b7d1c2e-5a4f-4e3b-9c8d-00000000ffff";
    fireEvent.change(screen.getByRole("textbox", { name: "Widget link" }), {
      target: { value: `https://widget.example/overlay/en?player=${gone}&layout=pill` },
    });
    expect(await screen.findByText(/FACEIT no longer knows its player/u, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "FACEIT nickname" })).toHaveValue("");
    expect(screen.queryByRole("textbox", { name: "Link for the browser source" })).not.toBeInTheDocument();
  });

  it("copies the link and says so, or asks to copy it by hand", async () => {
    const user = await findAnna();
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findAllByText("Link copied")).not.toHaveLength(0);
    expect(await navigator.clipboard.readText()).toContain(`/overlay/en?player=${ID}`);
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("denied"));
    await user.click(screen.getByRole("button", { name: "Link copied" }));
    expect(await screen.findByText(/Copying did not work/u)).toBeInTheDocument();
  });

  it("explains a nickname FACEIT does not know", async () => {
    const user = draw();
    await user.type(screen.getByRole("searchbox", { name: "FACEIT nickname" }), "ghost");
    expect(await screen.findByText(/No FACEIT player is called ghost/u, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "FACEIT nickname" })).toHaveAttribute("aria-invalid", "true");
  });

  it("sets an ELO goal and draws it with the session chart on the stage", async () => {
    const user = await findAnna();
    await user.click(screen.getByRole("tab", { name: "Content" }));
    expect(screen.queryByRole("spinbutton", { name: "Goal" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("switch", { name: "ELO goal" }));
    await user.click(screen.getByRole("switch", { name: "Session chart" }));
    const goal = screen.getByRole("spinbutton", { name: "Goal" });
    await user.clear(goal);
    await user.type(goal, "2800");
    expect(linkHas("goal=2800")).toBe(true);
    expect(stageWidget()).toHaveTextContent("Goal 2,800");
    expect(within(stageWidget()).getByRole("img", { name: /^ELO this session/u })).toBeInTheDocument();
    await user.clear(goal);
    await user.type(goal, "9");
    expect(linkHas("goal=2800")).toBe(true);
    await user.tab();
    expect(goal).toHaveValue(100);
    expect(linkHas("goal=100")).toBe(true);
    expect(stageWidget()).toHaveTextContent("reached");
  });

  it("shows the card of a played match on the stage for a few seconds", async () => {
    const user = draw();
    await user.click(screen.getByRole("button", { name: /^Win$/u }));
    const card = await within(stageWidget()).findByText(/^\+25 ELO$/u);
    expect(card.closest("output")).toHaveTextContent(/Win/u);
  });

  it("points to the chat page and makes the card of the day", async () => {
    const early = draw();
    await early.click(screen.getByRole("tab", { name: "Session" }));
    expect(screen.getByRole("link", { name: "Open the chat page" })).toHaveAttribute("href", "/en/chat");
    expect(screen.queryByRole("button", { name: "Show the card" })).not.toBeInTheDocument();

    await early.type(screen.getByRole("searchbox", { name: "FACEIT nickname" }), "anna");
    await screen.findByText("Found on FACEIT", {}, { timeout: 3000 });
    await early.click(screen.getByRole("button", { name: "Show the card" }));
    const card = screen.getByRole("img", { name: "Card of the day of anna" });
    expect(card).toHaveAttribute("src", expect.stringContaining(`/api/card?player=${ID}&lang=en&tz=`));
    expect(screen.getByRole("link", { name: "Download PNG" })).toHaveAttribute("download", "faceit-anna.png");
  });

  it("offers only the parts a layout has room for", async () => {
    const user = draw();
    await user.click(screen.getByRole("tab", { name: "Content" }));
    expect(screen.getAllByRole("switch")).toHaveLength(11);
    await user.click(within(screen.getByRole("group", { name: "Layout" })).getByRole("radio", { name: "Badge" }));
    expect(screen.getAllByRole("switch").map((entry) => entry.getAttribute("aria-labelledby") && entry)).toHaveLength(
      3,
    );
    expect(screen.queryByRole("switch", { name: "Average stats" })).not.toBeInTheDocument();
    expect(screen.getByText(/Average stats are hidden in Show/u)).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Results look" })).not.toBeInTheDocument();
  });

  it("shows the widget on a stream frame or close up, on a map, a plain scene or a screenshot", async () => {
    const created = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:shot");
    const user = draw();
    const stage = screen.getByRole("region", { name: "Preview" });
    expect(within(stage).getByRole("button", { name: "HUD" })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(stage).getByRole("button", { name: "HUD" }));
    expect(within(stage).getByRole("button", { name: "HUD" })).toHaveAttribute("aria-pressed", "false");
    await user.click(within(stage).getByRole("button", { name: "Place on the screen Middle left" }));
    await user.click(within(stage).getByRole("option", { name: "Bottom right" }));
    await user.click(within(stage).getByRole("button", { name: "Scene Dust II" }));
    await user.click(within(stage).getByRole("option", { name: "Inferno" }));
    expect(JSON.parse(localStorage.getItem("faceit-widget/builder") ?? "{}")).toMatchObject({
      stage: { scene: "inferno", place: "bottom-right", hud: false, view: "screen" },
    });

    await user.click(within(within(stage).getByRole("group", { name: "View" })).getByText("Close-up"));
    expect(within(stage).getByRole("group", { name: "Zoom" })).toBeInTheDocument();
    expect(within(stage).queryByRole("button", { name: "HUD" })).not.toBeInTheDocument();

    await user.click(within(stage).getByRole("button", { name: "Scene Inferno" }));
    await user.click(within(stage).getByRole("option", { name: "Your screenshot" }));
    expect(within(stage).getByText(/Drop a screenshot of your game here/u)).toBeInTheDocument();
    const shot = new File(["png"], "shot.png", { type: "image/png" });
    fireEvent.paste(document, { clipboardData: { files: [shot] } });
    expect(created).toHaveBeenCalledWith(shot);
    expect(within(stage).queryByText(/Drop a screenshot of your game here/u)).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("faceit-widget/builder") ?? "{}").stage.scene).toBe("inferno");
  });

  it("guides the way into OBS", () => {
    draw();
    const guide = screen.getByRole("region", { name: "Add it to OBS" });
    expect(within(guide).getAllByRole("listitem")).toHaveLength(4);
    expect(guide).toHaveTextContent(/double-click the widget/u);
  });
});
