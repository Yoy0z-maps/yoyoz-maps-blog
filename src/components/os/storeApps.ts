"use client";
import { useSyncExternalStore } from "react";
import { apps, type AppInfo } from "@/constant/apps";

/** My published apps, shown on the desktop and on the first mobile home screen. */
const STORE_APP_SLUGS = [
  "daily-english-sentence",
  "fine-studio",
  "magic-notch",
];
export const STORE_APPS: AppInfo[] = apps.filter((app) =>
  STORE_APP_SLUGS.includes(app.slug),
);

export type Device = "ios" | "android" | "desktop";

/** Decided by the visitor's real device, not by which shell the window size picked. */
function detectDevice(): Device {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  // iPadOS asks for desktop sites and reports itself as a Mac; touch gives it away.
  if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
  return "desktop";
}

const subscribe = () => () => {};
export const useDevice = () =>
  useSyncExternalStore<Device>(subscribe, detectDevice, () => "desktop");

/** App Store on iOS, Google Play on Android, the app's intro page everywhere else (Mac apps always). */
export function storeHref(app: AppInfo, device: Device) {
  if (device === "ios" && app.storeUrl) return app.storeUrl;
  if (device === "android" && app.playStoreUrl) return app.playStoreUrl;
  return `/apps/${app.slug}`;
}
