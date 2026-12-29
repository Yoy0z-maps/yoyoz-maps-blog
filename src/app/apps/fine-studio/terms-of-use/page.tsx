import type { Metadata } from "next";
import {
  AppPrivacyPage,
  termsMetadata,
} from "@/components/apps/AppPrivacyPage";
import { apps } from "@/constant/apps";
import { legalLocale, type LegalPageProps } from "@/constant/legal";
import English from "./English";
import Korean from "./Korean";

const app = apps.find((app) => app.slug === "fine-studio")!;

export function generateMetadata({ searchParams }: LegalPageProps): Metadata {
  return termsMetadata(app, app.terms!, legalLocale(searchParams));
}

export default function TermsPage({ searchParams }: LegalPageProps) {
  const locale = legalLocale(searchParams);
  return (
    <AppPrivacyPage
      app={app}
      announcedDate="2026-12-29"
      effectiveDate="2027-01-06"
      kind="terms"
      locale={locale}
      original="en"
    >
      {locale === "en" ? <English /> : <Korean />}
    </AppPrivacyPage>
  );
}
