export const FEEDBACK_LOCALES = ["ko", "en", "ja", "zh"] as const;
export type FeedbackLocale = (typeof FEEDBACK_LOCALES)[number];

export const FEEDBACK_LOCALE_NAMES: Record<FeedbackLocale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  zh: "中文",
};

export const FEEDBACK_CATEGORIES = [
  { value: "bug", emoji: "🐛" },
  { value: "idea", emoji: "💡" },
  { value: "review", emoji: "🌿" },
  { value: "other", emoji: "💬" },
] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number]["value"];

// Phones show a face instead of the score number.
export const FEEDBACK_RATING_FACES = ["😣", "😕", "🙂", "😊", "🤩"];
export const FEEDBACK_RATING_COUNT = FEEDBACK_RATING_FACES.length;
export const FEEDBACK_MESSAGE_MIN = 5;
export const FEEDBACK_MESSAGE_MAX = 2000;

// Screenshots are shrunk in the browser so a full submission stays under Vercel's 4.5 MB request cap.
export const FEEDBACK_SCREENSHOT_MAX = 3;
export const FEEDBACK_SCREENSHOT_BYTES = 1.2 * 1024 * 1024;
export const FEEDBACK_SCREENSHOT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Apps can open /apps/{slug}/feedback?inapp=1&lang=…&version=…&os=…&device=… in a WebView.
export type FeedbackContext = {
  inApp: boolean;
  version?: string;
  os?: string;
  device?: string;
};

// An explicit ?lang= wins, then the browser's Accept-Language; Korean when neither says.
export function feedbackLocale(
  lang: string | undefined,
  acceptLanguage: string | null,
): FeedbackLocale {
  const match = (tag: string) =>
    FEEDBACK_LOCALES.find((locale) =>
      tag.trim().toLowerCase().startsWith(locale),
    );
  const requested = lang && match(lang);
  if (requested) return requested;
  if (!acceptLanguage) return "ko";
  for (const part of acceptLanguage.split(",")) {
    const preferred = match(part.split(";")[0]);
    if (preferred) return preferred;
  }
  return "en";
}
