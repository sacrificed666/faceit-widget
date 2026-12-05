import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { i18nFor, renderWithI18n } from "@/test/render";

import Header from "./Header";

describe("Header", () => {
  it("links home in the language of the page and opens the settings", () => {
    renderWithI18n(<Header i18n={i18nFor("uk")} />, "uk");
    expect(screen.getByRole("link", { name: "Віджет, конструктор" })).toHaveAttribute("href", "/uk");
    expect(screen.getByRole("button", { name: "Налаштування" })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Конструктори" });
    expect(within(nav).getByRole("link", { name: "Гравець" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Команда" })).toHaveAttribute("href", "/uk/team");
    expect(within(nav).getByRole("link", { name: "Чат" })).toHaveAttribute("href", "/uk/chat");
  });

  it("marks the team builder and the chat page while they are open", () => {
    window.history.pushState({}, "", "/en/team");
    renderWithI18n(<Header i18n={i18nFor("en")} />);
    expect(screen.getByRole("link", { name: "Team" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Player" })).not.toHaveAttribute("aria-current");
    window.history.pushState({}, "", "/en/chat");
    renderWithI18n(<Header i18n={i18nFor("en")} />);
    expect(screen.getAllByRole("link", { name: "Chat" }).at(-1)).toHaveAttribute("aria-current", "page");
    window.history.pushState({}, "", "/");
  });
});
