import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  AppFeedbackPage,
  feedbackMetadata,
} from "@/components/apps/AppFeedbackPage";
import { apps } from "@/constant/apps";
import { feedbackLocale } from "@/constant/feedback";

type Props = {
  params: { slug: string };
  searchParams: Record<string, string | string[] | undefined>;
};

const findApp = (slug: string) => apps.find((app) => app.slug === slug);
const param = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) || undefined;
const localeOf = (searchParams: Props["searchParams"]) =>
  feedbackLocale(param(searchParams.lang), headers().get("accept-language"));

export const viewport: Viewport = { themeColor: "#fcfcfa" };

export function generateMetadata({ params, searchParams }: Props): Metadata {
  const app = findApp(params.slug);
  return app ? feedbackMetadata(app, localeOf(searchParams)) : {};
}

// The app name comes from the URL: /apps/fine-studio/feedback → Fine Studio.
export default function FeedbackPage({ params, searchParams }: Props) {
  const app = findApp(params.slug);
  if (!app) notFound();
  return (
    <AppFeedbackPage
      app={app}
      locale={localeOf(searchParams)}
      context={{
        inApp: ["1", "true"].includes(param(searchParams.inapp) ?? ""),
        version: param(searchParams.version),
        os: param(searchParams.os),
        device: param(searchParams.device),
      }}
    />
  );
}
