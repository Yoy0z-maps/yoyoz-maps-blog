import { z } from "zod";
import type { AppInfo } from "@/constant/apps";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_LOCALE_NAMES,
  FEEDBACK_LOCALES,
  FEEDBACK_MESSAGE_MAX,
  FEEDBACK_MESSAGE_MIN,
  FEEDBACK_RATING_COUNT,
} from "@/constant/feedback";
import { feedbackCopy } from "@/constant/feedbackCopy";

const SITE_URL = "https://www.yoy0z-maps.com";
const contextValue = z.string().trim().max(80).optional();

export const feedbackSchema = z.object({
  app: z.string().min(1).max(60),
  locale: z.enum(FEEDBACK_LOCALES),
  category: z.enum(FEEDBACK_CATEGORIES.map((c) => c.value)),
  rating: z.number().int().min(1).max(FEEDBACK_RATING_COUNT).nullable(),
  message: z
    .string()
    .trim()
    .min(FEEDBACK_MESSAGE_MIN)
    .max(FEEDBACK_MESSAGE_MAX),
  email: z.union([z.literal(""), z.email().max(120)]),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(0),
  context: z.object({
    inApp: z.boolean(),
    version: contextValue,
    os: contextValue,
    device: contextValue,
  }),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

// The channel is read in Korean, whatever language the visitor wrote in.
export function feedbackEmbed(
  app: AppInfo,
  input: FeedbackInput,
  userAgent: string,
  screenshots: string[] = [],
) {
  const ko = feedbackCopy.ko;
  const emoji = FEEDBACK_CATEGORIES.find(
    (c) => c.value === input.category,
  )!.emoji;
  const { inApp, version, os, device } = input.context;
  const environment = [
    inApp ? "📱 앱 내 화면" : "🌐 웹 브라우저",
    os && `OS ${os}`,
    version && `앱 v${version}`,
    device && `기기 ${device}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const icon = new URL(app.icon, SITE_URL).href;
  const appUrl = `${SITE_URL}/apps/${app.slug}`;
  // Discord merges embeds that share a url into one image gallery (up to four images).
  const image = (filename: string) => ({ url: `attachment://${filename}` });

  return {
    username: `${app.name} 피드백`,
    avatar_url: icon,
    allowed_mentions: { parse: [] },
    embeds: [
      {
        author: { name: app.name, icon_url: icon },
        title: `${emoji} ${ko.categories[input.category][0]}`,
        url: appUrl,
        description: input.message,
        color: parseInt(app.accent.slice(1), 16),
        fields: [
          { name: "앱", value: app.name, inline: true },
          {
            name: "만족도",
            value: input.rating
              ? `${"★".repeat(input.rating)}${"☆".repeat(FEEDBACK_RATING_COUNT - input.rating)} ${ko.ratings[input.rating - 1]}`
              : "선택 안 함",
            inline: true,
          },
          {
            name: "작성 언어",
            value: FEEDBACK_LOCALE_NAMES[input.locale],
            inline: true,
          },
          { name: "답변 이메일", value: input.email || "미입력" },
          { name: "환경", value: environment },
          ...(screenshots.length
            ? [{ name: "스크린샷", value: `${screenshots.length}장 첨부` }]
            : []),
          {
            name: "User-Agent",
            value: `\`${userAgent.slice(0, 300) || "unknown"}\``,
          },
        ],
        footer: { text: `/apps/${app.slug}/feedback` },
        timestamp: new Date().toISOString(),
        ...(screenshots[0] && { image: image(screenshots[0]) }),
      },
      ...screenshots
        .slice(1)
        .map((filename) => ({ url: appUrl, image: image(filename) })),
    ],
  };
}
