import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { AppInfo } from "@/constant/apps";
import { FEEDBACK_LOCALE_NAMES } from "@/constant/feedback";
import { feedbackCopy } from "@/constant/feedbackCopy";
import { legalCopy, type LegalKind, type LegalLocale } from "@/constant/legal";
import { AppShell } from "./AppShell";
import styles from "./apps.module.css";

const appName = (app: AppInfo, locale: LegalLocale) =>
  locale === "en" ? (app.nameEn ?? app.name) : app.name;

function legalMetadata(
  app: AppInfo,
  kind: LegalKind,
  path: string,
  locale?: LegalLocale,
): Metadata {
  const t = legalCopy[locale ?? "ko"];
  const name = appName(app, locale ?? "ko");
  const title = `${name} — ${t[kind].title}`;
  const description = t[kind].meta(name);
  const url = `https://www.yoy0z-maps.com${path}`;
  return {
    title,
    description,
    alternates: locale
      ? {
          canonical: `${url}?lang=${locale}`,
          languages: {
            ko: `${url}?lang=ko`,
            en: `${url}?lang=en`,
            "x-default": url,
          },
        }
      : { canonical: url },
    openGraph: { title, description, locale: t.ogLocale, type: "website" },
  };
}

// Pass a locale only for pages that have both languages.
export const privacyMetadata = (app: AppInfo, locale?: LegalLocale) =>
  legalMetadata(app, "privacy", `/apps/${app.slug}/privacy`, locale);
export const termsMetadata = (
  app: AppInfo,
  path: string,
  locale?: LegalLocale,
) => legalMetadata(app, "terms", path, locale);
export const deletionMetadata = (app: AppInfo, locale: LegalLocale) =>
  legalMetadata(app, "deletion", `/apps/${app.slug}/delete-account`, locale);

const LABELS: Record<LegalKind, string> = {
  privacy: "PRIVACY POLICY",
  terms: "TERMS OF USE",
  deletion: "ACCOUNT DELETION",
};

// With a locale, the page has a Korean / English switch. Without one it has a single language.
export function AppPrivacyPage({
  app,
  effectiveDate,
  announcedDate,
  kind = "privacy",
  locale,
  contentLang = locale ?? "ko",
  children,
}: {
  app: AppInfo;
  effectiveDate: string;
  announcedDate?: string;
  kind?: LegalKind;
  locale?: LegalLocale;
  contentLang?: string;
  children: ReactNode;
}) {
  const lang = locale ?? "ko";
  const t = legalCopy[lang];
  const name = appName(app, lang);
  return (
    <AppShell app={app} lang={lang} labels={feedbackCopy[lang].shell}>
      <header className={styles.privacyIntro}>
        <div className={styles.legalTopline}>
          <Link className={styles.textLink} href={`/apps/${app.slug}`}>
            {t.back(name)}
          </Link>
          {locale && (
            <nav className={styles.legalLanguages} aria-label={t.language}>
              {(["ko", "en"] as const).map((l) => (
                <Link
                  key={l}
                  href={`?lang=${l}`}
                  lang={l}
                  hrefLang={l}
                  aria-current={l === locale ? "true" : undefined}
                  replace
                  scroll={false}
                >
                  {FEEDBACK_LOCALE_NAMES[l]}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <div className={styles.appIdentity}>
          <Image
            unoptimized
            src={app.icon}
            width={60}
            height={60}
            alt=""
            className={styles.icon}
          />
          <div>
            <strong>{name}</strong>
            <span>{LABELS[kind]}</span>
          </div>
        </div>
        <h1>{t[kind].title}</h1>
        <p>{t[kind].description}</p>
        {announcedDate && (
          <span className={styles.privacyDate}>
            {t.announced} <time dateTime={announcedDate}>{announcedDate}</time>
          </span>
        )}{" "}
        <span className={styles.privacyDate}>
          {t.effective} <time dateTime={effectiveDate}>{effectiveDate}</time>
        </span>
      </header>
      <div className={styles.privacyLayout}>
        <article className={styles.privacyContent} lang={contentLang}>
          {locale === "en" && (
            <p>
              This is an English translation of the{" "}
              <Link href="?lang=ko">Korean original</Link>. If the two differ,
              the Korean version prevails.
            </p>
          )}
          {children}
        </article>
        <aside className={styles.contact}>
          <span className={styles.eyebrow}>PRIVACY SUPPORT</span>
          <h2>{t.contactTitle}</h2>
          <p>{t.contactBody}</p>
          <a
            className={styles.email}
            href={`mailto:work.johnhan@gmail.com?subject=${encodeURIComponent(`[${name}] ${t.contactSubject}`)}`}
          >
            work.johnhan@gmail.com
          </a>
          <Link
            className={styles.contactLink}
            href={`/apps/${app.slug}/support`}
          >
            {t.support}
          </Link>
        </aside>
      </div>
    </AppShell>
  );
}
