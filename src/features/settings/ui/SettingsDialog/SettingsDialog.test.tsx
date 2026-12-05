import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { renderWithI18n } from "@/test/render";

import SettingsButton from "../SettingsButton/SettingsButton";
import SettingsDialog from "./SettingsDialog";

afterEach(() => {
  document.cookie = "faceit-widget-locale=; path=/; max-age=0";
});

// An option of a settings group
const choice = (group: string, name: string) =>
  within(screen.getByRole("group", { name: group, hidden: true })).getByRole("radio", { name, hidden: true });

describe("SettingsDialog", () => {
  it("opens a labelled panel from the settings button", () => {
    renderWithI18n(
      <>
        <SettingsButton />
        <SettingsDialog />
      </>,
      "uk",
    );
    const button = screen.getByRole("button", { name: "Налаштування" });
    const panel = document.getElementById(button.getAttribute("popovertarget") ?? "");
    expect(panel).toHaveAttribute("popover", "auto");
    expect(document.getElementById(panel?.getAttribute("aria-labelledby") ?? "")).toHaveTextContent("Налаштування");
    expect(screen.getByRole("button", { name: "Закрити", hidden: true })).toHaveAttribute(
      "popovertargetaction",
      "hide",
    );
  });

  it("links every language to the same page", () => {
    window.history.replaceState(null, "", "/en");
    renderWithI18n(<SettingsDialog />);
    expect(screen.getAllByRole("link", { hidden: true }).map((link) => link.getAttribute("href"))).toEqual([
      "/en",
      "/uk",
      "/cs",
      "/de",
      "/es",
      "/fr",
      "/it",
      "/nl",
      "/pl",
      "/pt",
    ]);
    expect(screen.getByRole("link", { name: "English", hidden: true })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("link", { name: "Čeština", hidden: true })).toHaveAttribute("hreflang", "cs");
  });

  it("remembers the chosen language", async () => {
    const user = userEvent.setup();
    renderWithI18n(<SettingsDialog />);
    const portuguese = screen.getByRole("link", { name: "Português", hidden: true });
    portuguese.addEventListener("click", (event) => event.preventDefault());
    await user.click(portuguese);
    expect(document.cookie).toContain("faceit-widget-locale=pt");
  });

  it("follows the system theme by default", () => {
    renderWithI18n(<SettingsDialog />);
    expect(choice("Appearance", "Auto")).toBeChecked();
  });

  it("stores an explicit theme and returns to the system theme", async () => {
    const user = userEvent.setup();
    renderWithI18n(<SettingsDialog />);

    await user.click(choice("Appearance", "Dark"));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("faceit-widget/theme")).toBe("dark");
    expect(choice("Appearance", "Dark")).toBeChecked();

    await user.click(choice("Appearance", "Auto"));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem("faceit-widget/theme")).toBeNull();
  });

  it("offers no effects setting: the full effects are always on", () => {
    renderWithI18n(<SettingsDialog />);
    expect(screen.queryByRole("group", { hidden: true, name: "Effects" })).not.toBeInTheDocument();
  });

  it("keeps the browser theme color in sync with an explicit choice", async () => {
    const user = userEvent.setup();
    const light = Object.assign(document.createElement("meta"), {
      name: "theme-color",
      media: "(prefers-color-scheme: light)",
      content: "#f3f3f0",
    });
    const dark = Object.assign(document.createElement("meta"), {
      name: "theme-color",
      media: "(prefers-color-scheme: dark)",
      content: "#0f1011",
    });
    document.head.append(light, dark);
    renderWithI18n(<SettingsDialog />);

    await user.click(choice("Appearance", "Dark"));
    expect([light.content, dark.content]).toEqual(["#0f1011", "#0f1011"]);

    await user.click(choice("Appearance", "Auto"));
    expect([light.content, dark.content]).toEqual(["#f3f3f0", "#0f1011"]);
    light.remove();
    dark.remove();
  });
});
