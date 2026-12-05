import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MAP_PHOTOS, photoStyle, photoUrl, radarUrl } from "../../model/photos";
import { MAP_SCENES } from "../../model/stage";
import Hud from "../Hud/Hud";
import Scene from "./Scene";

describe("Scene", () => {
  it.each(MAP_SCENES)("shows the picture of %s over its own colour", (map) => {
    const { container } = render(<Scene map={map} />);
    const scene = container.firstElementChild;
    expect(scene).toHaveAttribute("aria-hidden", "true");
    expect(scene instanceof HTMLElement && scene.style.getPropertyValue("--tint")).toBe(MAP_PHOTOS[map].tint);
    expect(scene instanceof HTMLElement && scene.style.getPropertyValue("--photo")).toContain("/640?cb=");
    expect(scene instanceof HTMLElement && scene.style.getPropertyValue("--sharp")).toContain("/1280?cb=");
  });

  it("asks the wiki for a scaled picture and uses one size for small marks", () => {
    expect(photoUrl("mirage", 320)).toBe(
      "https://static.wikia.nocookie.net/cswikia/images/f/f5/De_mirage_cs2.png/revision/latest/scale-to-width-down/320?cb=20230807124319",
    );
    const thumb = photoStyle("nuke", "thumb");
    expect(thumb).toMatchObject({ "--tint": "#9bbcd4" });
    expect(Reflect.get(thumb, "--photo")).toBe(Reflect.get(thumb, "--sharp"));
  });

  it("draws a game interface on a 1080p grid with drawn corridors on a plain scene", () => {
    const { container } = render(<Hud />);
    expect(container.querySelector("svg")).toHaveAttribute("viewBox", "0 0 1920 1080");
    expect(container).toHaveTextContent("1:42");
    expect(container).toHaveTextContent("$4750");
    expect(container.querySelector("image")).toBeNull();
  });

  it("puts the map's own radar from the wiki in the round radar", () => {
    const { container, rerender } = render(<Hud map="inferno" />);
    expect(container.querySelector("image")).toHaveAttribute("href", radarUrl("inferno", 160));
    rerender(<Hud map="inferno" sharp />);
    expect(container.querySelector("image")).toHaveAttribute("href", radarUrl("inferno"));
    expect(radarUrl("inferno")).toBe(
      "https://static.wikia.nocookie.net/cswikia/images/1/11/CS2_inferno_radar.png/revision/latest/scale-to-width-down/320?cb=20230901123108",
    );
  });
});
