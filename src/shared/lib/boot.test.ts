import { afterEach, describe, expect, it } from "vitest";

import { BOOT_SCRIPT } from "./boot";

// Runs the boot script as the browser would in the head of the page
const boot = () => {
  const script = document.createElement("script");
  script.textContent = BOOT_SCRIPT;
  document.head.append(script);
  script.remove();
  document.dispatchEvent(new Event("DOMContentLoaded"));
};

afterEach(() => {
  document.head.querySelectorAll("meta").forEach((meta) => meta.remove());
});

describe("BOOT_SCRIPT", () => {
  it("applies the saved theme and its browser colour", () => {
    localStorage.setItem("faceit-widget/theme", "dark");
    const meta = Object.assign(document.createElement("meta"), { name: "theme-color", content: "#f3f3f0" });
    document.head.append(meta);
    boot();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(meta.content).toBe("#0f1011");
  });

  it("follows the system without a saved theme", () => {
    boot();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it("ignores a saved value it does not know", () => {
    localStorage.setItem("faceit-widget/theme", "sepia");
    boot();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});
