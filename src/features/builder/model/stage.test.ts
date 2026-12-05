import { describe, expect, it } from "vitest";

import { DEFAULT_STAGE, isMapScene, parseStage, SCENES } from "./stage";

describe("stage", () => {
  it("reads stored choices and falls back on broken ones", () => {
    expect(parseStage({ scene: "nuke", view: "close", place: "bottom", zoom: "150", hud: false })).toEqual({
      scene: "nuke",
      view: "close",
      place: "bottom",
      zoom: "150",
      hud: false,
    });
    expect(parseStage({ scene: "airport", view: "far", place: "moon", zoom: "300", hud: "yes" })).toEqual(
      DEFAULT_STAGE,
    );
    expect(parseStage(null)).toEqual(DEFAULT_STAGE);
  });

  it("never keeps a screenshot for the next visit", () => {
    expect(parseStage({ scene: "own" }).scene).toBe(DEFAULT_STAGE.scene);
  });

  it("tells the maps from the plain scenes", () => {
    expect(SCENES.filter(isMapScene)).toHaveLength(13);
    expect(isMapScene("green")).toBe(false);
  });
});
