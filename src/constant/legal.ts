import { headers } from "next/headers";
import { feedbackLocale } from "./feedback";

export type LegalLocale = "ko" | "en";
export type LegalKind = "privacy" | "terms" | "deletion";
export type LegalPageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

// Same rule as the feedback page: ?lang= wins, then the browser language, then Korean.
// Languages without a translation get English.
export function legalLocale(
  searchParams: LegalPageProps["searchParams"],
): LegalLocale {
  const lang = searchParams.lang;
  return feedbackLocale(
    Array.isArray(lang) ? lang[0] : lang,
    headers().get("accept-language"),
  ) === "ko"
    ? "ko"
    : "en";
}

export const legalCopy = {
  ko: {
    ogLocale: "ko_KR",
    language: "언어",
    back: (app: string) => `← ${app} 소개로 돌아가기`,
    announced: "공고일",
    effective: "시행일",
    contactTitle: "개인정보 문의",
    contactBody: "개인정보 처리나 계정 삭제에 관한 문의를 보내주세요.",
    contactSubject: "개인정보 문의",
    support: "고객 지원 ↗",
    privacy: {
      title: "개인정보처리방침",
      description: "개인정보의 이용과 보호에 관한 안내입니다.",
      meta: (app: string) =>
        `${app}의 개인정보 처리, 보관 및 삭제, 외부 서비스와 문의 안내.`,
    },
    terms: {
      title: "이용약관",
      description:
        "서비스 이용 조건과 운영자 및 이용자의 권리·의무에 관한 안내입니다.",
      meta: (app: string) =>
        `${app}의 서비스 이용 조건과 운영자 및 이용자의 권리·의무 안내.`,
    },
    deletion: {
      title: "계정 삭제 안내",
      description: "계정을 지우는 방법과 지워지는 정보를 안내합니다.",
      meta: (app: string) =>
        `${app} 계정을 삭제하는 방법과 지우는 정보, 남는 정보 안내.`,
    },
  },
  en: {
    ogLocale: "en_US",
    language: "Language",
    back: (app: string) => `← Back to ${app}`,
    announced: "Announced",
    effective: "Effective",
    contactTitle: "Privacy questions",
    contactBody:
      "Contact us about your personal information or deleting your account.",
    contactSubject: "Privacy question",
    support: "Support ↗",
    privacy: {
      title: "Privacy Policy",
      description: "How your personal information is used and protected.",
      meta: (app: string) =>
        `How ${app} handles, keeps and deletes personal information, the services it uses, and how to contact us.`,
    },
    terms: {
      title: "Terms of Use",
      description:
        "The conditions of use, and the rights and duties of the operator and users.",
      meta: (app: string) =>
        `The conditions for using ${app}, and the rights and duties of the operator and users.`,
    },
    deletion: {
      title: "Deleting Your Account",
      description: "How to delete your account and what is deleted.",
      meta: (app: string) =>
        `How to delete your ${app} account, what is deleted and what is kept.`,
    },
  },
};
