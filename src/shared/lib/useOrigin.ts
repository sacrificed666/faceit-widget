"use client";

import { useSyncExternalStore } from "react";

// The page has no address on the server; a link needs the one the browser sees
const noSubscribe = () => () => {};

// The address of this site in the browser, empty while rendering on the server
export const useOrigin = (): string =>
  useSyncExternalStore(
    noSubscribe,
    () => window.location.origin,
    () => "",
  );
