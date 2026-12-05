import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { config, proxy } from "./proxy";

const ORIGIN = "https://widget.example.com";

// Runs the proxy for an address with headers
const visit = (path: string, headers: Record<string, string> = {}) =>
  proxy(new NextRequest(new URL(path, ORIGIN), { headers }));

describe("proxy", () => {
  it("sends an address without a language to the browser language and keeps the query", () => {
    const response = visit("/?from=obs", { "accept-language": "uk-UA,uk;q=0.9,en;q=0.8" });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/uk?from=obs`);
    expect(response.headers.get("vary")).toBe("Accept-Language, Cookie");
  });

  it("prefers the language chosen earlier", () => {
    const response = visit("/", { cookie: "faceit-widget-locale=pl", "accept-language": "de-DE" });
    expect(response.headers.get("location")).toBe(`${ORIGIN}/pl`);
  });

  it("ignores a cookie with an unknown language", () => {
    const response = visit("/", { cookie: "faceit-widget-locale=ru", "accept-language": "fr" });
    expect(response.headers.get("location")).toBe(`${ORIGIN}/fr`);
  });

  it("lowercases the language of the address", () => {
    const response = visit("/EN?x=1");
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en?x=1`);
  });

  it("lets every page in a language through", () => {
    for (const path of ["/en", "/uk/anything"]) {
      expect(visit(path).headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("skips the widget, the API, static files and metadata files", () => {
    const [matcher] = config.matcher;
    const pattern = new RegExp(`^${matcher?.source ?? ""}$`, "u");
    const handled = ["/", "/en", "/overlays", "/apis", "/iconic", "/robots.txt.bak", "/healthz-x"];
    expect(handled.filter((path) => pattern.test(path))).toEqual(handled);
    const skipped = [
      "/overlay/en",
      "/api/players",
      "/api/players/abc",
      "/_next/static/x.js",
      "/_next/image",
      "/flags/UA",
      "/pwa/icon-192.png",
      "/robots.txt",
      "/sitemap.xml",
      "/manifest.webmanifest",
      "/apple-icon",
      "/icon.svg",
      "/favicon.ico",
      "/healthz",
      "/healthz/faceit",
      "/.well-known/security.txt",
    ];
    expect(skipped.filter((path) => pattern.test(path))).toEqual([]);
  });
});
