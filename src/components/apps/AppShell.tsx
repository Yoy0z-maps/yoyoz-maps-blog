import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import {
  APP_LOCALE_NAMES,
  APP_LOCALES,
  isTranslated,
  type AppLocale,
} from "@/constant/appLocale";
import { apps, type AppInfo } from "@/constant/apps";
import { appCopy } from "@/constant/appCopy";
import { FeedbackLanguageSelect } from "./FeedbackLanguageSelect";
import styles from "./apps.module.css";

const koreanLabels = {
  skip: "본문으로 바로가기",
  nav: "앱 탐색",
  about: "앱 소개",
  support: "고객 지원",
  feedback: "피드백 보내기",
  privacy: "개인정보처리방침",
  terms: "이용약관",
};

export type ShellLabels = typeof koreanLabels;

/** Pages with translations stay in the language being read. */
export const localeQuery = (lang: string) =>
  lang === "ko" ? "" : `?lang=${lang}`;

export function AppShell({
  app,
  embedded = false,
  lang = "ko",
  labels = koreanLabels,
  languages = false,
  className = "",
  children,
}: {
  app: AppInfo;
  // Inside an app's WebView, drop the site navigation and footer.
  embedded?: boolean;
  lang?: string;
  labels?: ShellLabels;
  /** Shows the language picker. */
  languages?: boolean;
  className?: string;
  children: ReactNode;
}) {
  // A Korean choice is kept too, for readers whose browser is in another language.
  const query = languages ? `?lang=${lang}` : localeQuery(lang);
  const support = `/apps/${app.slug}${app.supportOnPage ? `${query}#support` : `/support${query}`}`;
  return (
    <div
      lang={lang}
      className={`${styles.page} ${embedded ? styles.embedded : ""} ${className}`}
      style={
        { "--app-accent": app.accent, "--app-soft": app.soft } as CSSProperties
      }
    >
      <a href="#main" className={styles.skip}>
        {labels.skip}
      </a>
      {!embedded && (
        <header className={styles.header}>
          <Link href="/" className={styles.wordmark}>
            Yoy0z-maps<span> / APPS</span>
          </Link>
          <nav aria-label={labels.nav}>
            {apps
              .filter((item) => !item.unlisted)
              .map((item) => (
                <Link
                  key={item.slug}
                  href={`/apps/${item.slug}${isTranslated(item) ? query : ""}`}
                  aria-current={item.slug === app.slug ? "page" : undefined}
                >
                  {lang === "ko" ? item.name : (item.nameEn ?? item.name)}
                </Link>
              ))}
          </nav>
          <div className={styles.headerTools}>
            {languages && (
              <FeedbackLanguageSelect
                className={styles.langSelect}
                label={appCopy[lang as AppLocale].language}
                value={lang}
                options={APP_LOCALES.map((l) => ({
                  value: l,
                  label: APP_LOCALE_NAMES[l],
                  href: `?lang=${l}`,
                }))}
              />
            )}
            <Link className={styles.supportNav} href={support}>
              {labels.support} ↗
            </Link>
          </div>
        </header>
      )}
      <main id="main" className={styles.main}>
        {children}
      </main>
      {!embedded && (
        <footer className={styles.footer}>
          <Link href="/">© {new Date().getFullYear()} Yoy0z-maps</Link>
          <div>
            <Link href={`/apps/${app.slug}${isTranslated(app) ? query : ""}`}>
              {labels.about}
            </Link>
            <Link href={support}>{labels.support}</Link>
            <Link href={`/apps/${app.slug}/feedback${query}`}>
              {labels.feedback}
            </Link>
            {app.privacy && (
              <Link href={`${app.privacy}${query}`}>{labels.privacy}</Link>
            )}
            {app.terms && (
              <Link href={`${app.terms}${query}`}>{labels.terms}</Link>
            )}
            {app.licensesUrl && (
              <a
                href={app.licensesUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Source Licenses
              </a>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
