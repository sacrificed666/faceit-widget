import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, vi } from "vitest";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...props }: { href: string; children?: ReactNode } & Record<string, unknown>) =>
      createElement("a", { href, ...props }, children),
  };
});

vi.mock("next/image", async () => {
  const { createElement } = await import("react");
  return {
    default: ({
      src,
      alt,
      fill: _fill,
      unoptimized: _unoptimized,
      ...props
    }: { src: string; alt: string } & Record<string, unknown>) => createElement("img", { src, alt, ...props }),
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/en");
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

// jsdom hides every popover and opens none: their hidden attribute decides instead
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = "[popover]:not([hidden]) { display: block; }";
  document.head.append(style);
}

// jsdom has no media queries: every query answers no
if (typeof window !== "undefined" && !("matchMedia" in window)) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// jsdom has no ResizeObserver: this one reports once, when asked to observe
class ResizeObserverStub {
  readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  // Reports the element at once, like the first report of a browser
  observe() {
    this.callback([], this);
  }

  // Nothing to stop: the stub never watches
  unobserve() {}

  // Nothing to stop: the stub never watches
  disconnect() {}
}

if (typeof window !== "undefined" && !("ResizeObserver" in window)) {
  Object.defineProperty(window, "ResizeObserver", { configurable: true, writable: true, value: ResizeObserverStub });
}

// jsdom does not scroll: lists that keep an option in view get a quiet stand-in
if (typeof Element !== "undefined" && !("scrollIntoView" in Element.prototype)) {
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, writable: true, value: () => {} });
}

// jsdom has no IntersectionObserver: this one sees every element at once
class IntersectionObserverStub implements IntersectionObserver {
  readonly callback: IntersectionObserverCallback;
  readonly root = null;
  readonly rootMargin = "0px";
  readonly scrollMargin = "0px";
  readonly thresholds = [0];

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  // Reports the element as on screen, like a page with everything in view
  observe(target: Element) {
    const box = target.getBoundingClientRect();
    const entry: IntersectionObserverEntry = {
      isIntersecting: true,
      intersectionRatio: 1,
      target,
      boundingClientRect: box,
      intersectionRect: box,
      rootBounds: null,
      time: 0,
    };
    this.callback([entry], this);
  }

  // Nothing waits in the queue of the stub
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  // Nothing to stop: the stub never watches
  unobserve() {}

  // Nothing to stop: the stub never watches
  disconnect() {}
}

if (typeof window !== "undefined" && !("IntersectionObserver" in window)) {
  Object.defineProperty(window, "IntersectionObserver", {
    configurable: true,
    writable: true,
    value: IntersectionObserverStub,
  });
}
