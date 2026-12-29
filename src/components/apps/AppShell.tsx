import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { apps, type AppInfo } from "@/constant/apps";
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

export function AppShell({
  app,
  embedded = false,
  lang = "ko",
  labels = koreanLabels,
  className = "",
  children,
}: {
  app: AppInfo;
  // Inside an app's WebView, drop the site navigation and footer.
  embedded?: boolean;
  lang?: string;
  labels?: ShellLabels;
  className?: string;
  children: ReactNode;
}) {
  // Pages with translations stay in the language being read.
  const query = lang === "ko" ? "" : `?lang=${lang}`;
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
                  href={`/apps/${item.slug}`}
                  aria-current={item.slug === app.slug ? "page" : undefined}
                >
                  {item.name}
                </Link>
              ))}
          </nav>
          <Link
            className={styles.supportNav}
            href={`/apps/${app.slug}/support`}
          >
            {labels.support} ↗
          </Link>
        </header>
      )}
      <main id="main" className={styles.main}>
        {children}
      </main>
      {!embedded && (
        <footer className={styles.footer}>
          <Link href="/">© {new Date().getFullYear()} Yoy0z-maps</Link>
          <div>
            <Link href={`/apps/${app.slug}`}>{labels.about}</Link>
            <Link href={`/apps/${app.slug}/support`}>{labels.support}</Link>
            <Link href={`/apps/${app.slug}/feedback${query}`}>
              {labels.feedback}
            </Link>
            {app.privacy && (
              <Link href={`${app.privacy}${query}`}>{labels.privacy}</Link>
            )}
            {app.terms && (
              <Link href={`${app.terms}${query}`}>{labels.terms}</Link>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
