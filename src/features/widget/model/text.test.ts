import { describe, expect, it } from "vitest";

import { CATALOG } from "@/test/render";

import { pickWidgetMessages, widgetText } from "./text";

describe("widget text", () => {
  it("keeps only the words of the widget", () => {
    const messages = pickWidgetMessages(CATALOG.de);
    expect(Object.keys(messages).every((key) => key.startsWith("widget."))).toBe(true);
    expect(messages["widget.elo"]).toBe("ELO");
    expect(messages["hero.title"]).toBeUndefined();
  });

  it("speaks the language of the widget with its plurals and numbers", () => {
    const { t, format } = widgetText("uk", pickWidgetMessages(CATALOG.uk));
    expect(t("widget.wins", { count: 3 })).toBe("3 перемоги");
    expect(t("widget.losses", { count: 5 })).toBe("5 поразок");
    expect(format.integer(1684)).toMatch(/^1\s684$/u);
  });
});
