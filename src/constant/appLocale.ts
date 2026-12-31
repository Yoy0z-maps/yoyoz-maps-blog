import { headers } from "next/headers";
import type { AppInfo } from "./apps";
import { appTranslations } from "./appTranslations";

export const APP_LOCALES = ["ko", "en", "ja", "zh-Hans", "zh-Hant"] as const;
export type AppLocale = (typeof APP_LOCALES)[number];

export const APP_LOCALE_NAMES: Record<AppLocale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁體中文",
};

function match(tag: string): AppLocale | undefined {
  const parts = tag.trim().toLowerCase().split(/[-_]/);
  if (parts[0] === "zh") {
    if (parts.includes("hant")) return "zh-Hant";
    if (parts.includes("hans")) return "zh-Hans";
    return parts.some((part) => ["tw", "hk", "mo"].includes(part))
      ? "zh-Hant"
      : "zh-Hans";
  }
  return APP_LOCALES.find((locale) => locale === parts[0]);
}

// Same rule as the feedback page: ?lang= wins, then the browser language, then Korean.
// Languages without a translation get English.
export function pickAppLocale(
  lang: string | undefined,
  acceptLanguage: string | null,
): AppLocale {
  const requested = lang && match(lang);
  if (requested) return requested;
  if (!acceptLanguage) return "ko";
  for (const part of acceptLanguage.split(",")) {
    const preferred = match(part.split(";")[0]);
    if (preferred) return preferred;
  }
  return "en";
}

export type AppPageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

export function appLocale(searchParams: AppPageProps["searchParams"]) {
  const lang = searchParams.lang;
  return pickAppLocale(
    Array.isArray(lang) ? lang[0] : lang,
    headers().get("accept-language"),
  );
}

export const isTranslated = (app: AppInfo) => app.slug in appTranslations;

/** The app with its texts, pictures and store links in this language. Korean is in apps.ts. */
export function localizeApp(app: AppInfo, locale: AppLocale): AppInfo {
  if (locale === "ko") return app;
  return { ...app, ...appTranslations[app.slug]?.[locale] };
}
