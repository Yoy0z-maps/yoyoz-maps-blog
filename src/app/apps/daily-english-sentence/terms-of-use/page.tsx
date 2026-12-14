import {
  AppPrivacyPage,
  termsMetadata,
} from "@/components/apps/AppPrivacyPage";
import { LegalSections } from "@/components/apps/LegalSections";
import { apps } from "@/constant/apps";
import { termsOfService } from "../legal";

const app = apps.find((app) => app.slug === "daily-english-sentence")!;
export const metadata = termsMetadata(app, app.terms!);

export default function TermsPage() {
  return (
    <AppPrivacyPage
      app={app}
      announcedDate="2026-12-14"
      effectiveDate="2026-12-21"
      title="이용약관"
      label="TERMS OF USE"
      description="서비스 이용 조건과 운영자 및 이용자의 권리·의무에 관한 안내입니다."
    >
      <LegalSections document={termsOfService} />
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
