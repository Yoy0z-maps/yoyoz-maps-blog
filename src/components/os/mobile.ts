"use client";
import { useSyncExternalStore } from "react";
export const MOBILE_QUERY =
  "(max-width: 767px), (pointer: coarse) and (max-width: 1024px)";
const subscribe = (callback: () => void) => {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
export const useMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
