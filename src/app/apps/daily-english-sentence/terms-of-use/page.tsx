import type { Metadata } from "next";
import {
  AppPrivacyPage,
  termsMetadata,
} from "@/components/apps/AppPrivacyPage";
import { LegalSections } from "@/components/apps/LegalSections";
import { apps } from "@/constant/apps";
import { legalLocale, type LegalPageProps } from "@/constant/legal";
import { termsOfService } from "../legal";
import { termsOfServiceEn } from "../legal.en";

const app = apps.find((app) => app.slug === "daily-english-sentence")!;

export function generateMetadata({ searchParams }: LegalPageProps): Metadata {
  return termsMetadata(app, app.terms!, legalLocale(searchParams));
}

export default function TermsPage({ searchParams }: LegalPageProps) {
  const locale = legalLocale(searchParams);
  return (
    <AppPrivacyPage
      app={app}
      announcedDate="2026-12-14"
      effectiveDate="2026-12-21"
      kind="terms"
      locale={locale}
    >
      <LegalSections
        document={locale === "en" ? termsOfServiceEn : termsOfService}
      />
      <hr />
      <p>
        {locale === "ko" ? "운영자" : "Operator"}: YOHAN HAN (Yoy0z-maps)
        <br />
        {locale === "ko" ? "이메일" : "Email"}:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
    </AppPrivacyPage>
  );
}
