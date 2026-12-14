import {
  AppPrivacyPage,
  privacyMetadata,
} from "@/components/apps/AppPrivacyPage";
import { LegalSections } from "@/components/apps/LegalSections";
import { apps } from "@/constant/apps";
import { privacyPolicy } from "../legal";

const app = apps.find((app) => app.slug === "daily-english-sentence")!;
export const metadata = privacyMetadata(app);

export default function PrivacyPage() {
  return (
    <AppPrivacyPage
      app={app}
      announcedDate="2026-12-14"
      effectiveDate="2026-12-21"
    >
      <LegalSections document={privacyPolicy} />
      <hr />
      <p>
        운영자: YOHAN HAN (Yoy0z-maps)
        <br />
        이메일:{" "}
        <a href="mailto:work.johnhan@gmail.com">work.johnhan@gmail.com</a>
      </p>
    </AppPrivacyPage>
  );
}
