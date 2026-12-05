import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_SESSION, SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { DEFAULT_SETTINGS } from "@/features/widget/model/settings";
import { pickWidgetMessages, widgetText } from "@/features/widget/model/text";
import { buildView } from "@/features/widget/model/view";
import { CATALOG, renderWithI18n } from "@/test/render";

import { DEFAULT_STAGE, type StageState } from "../../model/stage";
import Stage from "./Stage";

const TEXT = widgetText("en", pickWidgetMessages(CATALOG.en));
const VIEW = buildView(SAMPLE_SNAPSHOT, DEFAULT_SETTINGS, SAMPLE_SESSION);

// Draws the stage with its own handlers
const draw = (stage: Partial<StageState> = {}) => {
  const onStage = vi.fn<(change: Partial<StageState>) => void>();
  const onSize = vi.fn<(size: { width: number; height: number }) => void>();
  const onTrial = vi.fn<(result: "win" | "loss" | null) => void>();
  const utils = renderWithI18n(
    <Stage
      view={VIEW}
      settings={DEFAULT_SETTINGS}
      text={TEXT}
      flash={null}
      live={false}
      stage={{ ...DEFAULT_STAGE, ...stage }}
      onStage={onStage}
      onSize={onSize}
      onTrial={onTrial}
    />,
  );
  return { ...utils, onStage, onSize, onTrial };
};

describe("Stage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("measures the widget for OBS and plays matches", async () => {
    const { onSize, onTrial } = draw();
    expect(onSize).toHaveBeenCalledWith({ width: 32, height: 32 });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Win" }));
    await user.click(screen.getByRole("button", { name: "Loss" }));
    await user.click(screen.getByRole("button", { name: "Start over" }));
    expect(onTrial.mock.calls).toEqual([["win"], ["loss"], [null]]);
  });

  it("zooms the close view and asks for a map, a place and the HUD on the screen view", async () => {
    const user = userEvent.setup();
    const close = draw({ view: "close" });
    expect(screen.queryByRole("group", { name: "Close-up" })).not.toBeInTheDocument();
    await user.click(within(screen.getByRole("group", { name: "Zoom" })).getByText("150%"));
    expect(close.onStage).toHaveBeenCalledWith({ zoom: "150" });
    close.unmount();
    const zoomed = draw({ view: "close", zoom: "150" });
    expect(screen.getByRole("group", { name: "Close-up" })).toHaveAttribute("tabindex", "0");
    zoomed.unmount();
    const { onStage } = draw();
    await user.click(screen.getByRole("button", { name: "HUD" }));
    expect(onStage).toHaveBeenCalledWith({ hud: false });
    await user.click(within(screen.getByRole("group", { name: "View" })).getByText("Close-up"));
    expect(onStage).toHaveBeenCalledWith({ view: "close" });
    await user.click(screen.getByRole("button", { name: "Place on the screen Middle left" }));
    await user.click(screen.getByRole("option", { name: "Top centre" }));
    expect(onStage).toHaveBeenCalledWith({ place: "top" });
  });

  it("takes a screenshot dropped on it or chosen as a file", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValueOnce("blob:one").mockReturnValueOnce("blob:two");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockReturnValue();
    const { container, onStage, unmount } = draw({ scene: "own" });
    expect(screen.getByText(/Drop a screenshot of your game here/u)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "HUD" })).not.toBeInTheDocument();
    expect(container.querySelector("svg[viewBox='0 0 1920 1080']")).toBeNull();
    const shot = new File(["png"], "shot.png", { type: "image/png" });
    const room = container.querySelector("[class*='viewport']");
    if (!room) throw new Error("no stage room");
    fireEvent.dragOver(room, { dataTransfer: { types: ["Files"], files: [] } });
    // A dropped file that is no picture stays out of the tab and is named as such
    const kept = fireEvent.drop(room, { dataTransfer: { types: ["Files"], files: [new File(["x"], "notes.txt")] } });
    expect(kept).toBe(false);
    expect(onStage).not.toHaveBeenCalled();
    expect(screen.getByText("Only a picture can be the backdrop: PNG, JPG or WebP.")).toBeInTheDocument();
    fireEvent.drop(room, { dataTransfer: { types: ["Files"], files: [shot] } });
    expect(onStage).toHaveBeenCalledWith({ scene: "own" });
    expect(screen.queryByText(/Only a picture/u)).not.toBeInTheDocument();
    expect(container.querySelector<HTMLElement>("[style*='blob:one']")).not.toBeNull();
    const input = container.querySelector<HTMLInputElement>("input[type='file']");
    if (!input) throw new Error("no file field");
    await userEvent.setup().upload(input, shot);
    expect(revoke).toHaveBeenCalledWith("blob:one");
    unmount();
    expect(revoke).toHaveBeenCalledWith("blob:two");
  });

  it("opens the file dialog when the own screenshot is picked without one", async () => {
    const { container, onStage } = draw();
    const input = container.querySelector<HTMLInputElement>("input[type='file']");
    const click = vi.spyOn(input ?? HTMLInputElement.prototype, "click").mockReturnValue();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Scene Dust II" }));
    await user.click(screen.getByRole("option", { name: "Your screenshot" }));
    expect(onStage).toHaveBeenCalledWith({ scene: "own" });
    expect(click).toHaveBeenCalled();
  });
});
