import type { Metadata } from "next";
import {
  AppPrivacyPage,
  privacyMetadata,
} from "@/components/apps/AppPrivacyPage";
import { LegalSections } from "@/components/apps/LegalSections";
import { apps } from "@/constant/apps";
import { legalLocale, type LegalPageProps } from "@/constant/legal";
import { privacyPolicy } from "../legal";
import { privacyPolicyEn } from "../legal.en";

const app = apps.find((app) => app.slug === "daily-english-sentence")!;

export function generateMetadata({ searchParams }: LegalPageProps): Metadata {
  return privacyMetadata(app, legalLocale(searchParams));
}

export default function PrivacyPage({ searchParams }: LegalPageProps) {
  const locale = legalLocale(searchParams);
  return (
    <AppPrivacyPage
      app={app}
      announcedDate="2026-12-14"
      effectiveDate="2026-12-21"
      locale={locale}
    >
      <LegalSections
        document={locale === "en" ? privacyPolicyEn : privacyPolicy}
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
