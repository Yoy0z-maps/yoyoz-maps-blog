import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaChevronLeft, FaLeaf } from "react-icons/fa";
import type { AppInfo } from "@/constant/apps";
import {
  FEEDBACK_LOCALE_NAMES,
  FEEDBACK_LOCALES,
  type FeedbackContext,
  type FeedbackLocale,
} from "@/constant/feedback";
import { feedbackCopy } from "@/constant/feedbackCopy";
import { AppShell } from "./AppShell";
import { FeedbackForm } from "./FeedbackForm";
import { FeedbackLanguageSelect } from "./FeedbackLanguageSelect";
import styles from "./apps.module.css";

const feedbackUrl = (app: AppInfo) =>
  `https://www.yoy0z-maps.com/apps/${app.slug}/feedback`;

export function feedbackMetadata(
  app: AppInfo,
  locale: FeedbackLocale,
): Metadata {
  const t = feedbackCopy[locale];
  const title = t.metaTitle(app.name);
  const description = t.metaDescription(app.name);
  return {
    title,
    description,
    alternates: {
      canonical: `${feedbackUrl(app)}?lang=${locale}`,
      languages: {
        ...Object.fromEntries(
          FEEDBACK_LOCALES.map((l) => [l, `${feedbackUrl(app)}?lang=${l}`]),
        ),
        "x-default": feedbackUrl(app),
      },
    },
    openGraph: { title, description, locale: t.ogLocale, type: "website" },
  };
}

// Language links keep the app-provided context so switching stays inside the WebView flow.
function languageHref(locale: FeedbackLocale, context: FeedbackContext) {
  const params = new URLSearchParams({ lang: locale });
  if (context.inApp) params.set("inapp", "1");
  for (const key of ["version", "os", "device"] as const) {
    if (context[key]) params.set(key, context[key]);
  }
  return `?${params}`;
}

export function AppFeedbackPage({
  app,
  locale,
  context,
}: {
  app: AppInfo;
  locale: FeedbackLocale;
  context: FeedbackContext;
}) {
  const t = feedbackCopy[locale];
  const attached = [
    [t.meta.app, app.name],
    [t.meta.screen, context.inApp ? t.meta.inApp : t.meta.web],
    [t.meta.language, FEEDBACK_LOCALE_NAMES[locale]],
    [t.meta.version, context.version],
    [t.meta.os, context.os],
    [t.meta.device, context.device],
  ].filter((row): row is string[] => Boolean(row[1]));
  // Shown in the desktop aside, and in a collapsible row above the submit button on phones.
  const info = (
    <div className={styles.feedbackInfoBody}>
      <ul className={styles.feedbackNotes}>
        {t.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <span className={styles.eyebrow}>{t.attached}</span>
      <dl className={styles.feedbackMeta}>
        {attached.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <AppShell
      app={app}
      embedded={context.inApp}
      lang={locale}
      labels={t.shell}
      className={styles.feedbackPage}
    >
      <div className={styles.feedbackAppBar}>
        <div>
          {!context.inApp && (
            <Link
              className={styles.feedbackBarBack}
              href={`/apps/${app.slug}`}
              aria-label={t.viewApp(app.name)}
            >
              <FaChevronLeft aria-hidden />
            </Link>
          )}
        </div>
        <strong>{app.name}</strong>
        <div>
          <FeedbackLanguageSelect
            label={t.language}
            value={locale}
            options={FEEDBACK_LOCALES.map((l) => ({
              value: l,
              label: FEEDBACK_LOCALE_NAMES[l],
              href: languageHref(l, context),
            }))}
          />
        </div>
      </div>
      <header className={styles.feedbackIntro}>
        <div className={styles.feedbackTopline}>
          {!context.inApp && (
            <Link className={styles.textLink} href={`/apps/${app.slug}`}>
              {t.back(app.name)}
            </Link>
          )}
          <nav className={styles.feedbackLanguages} aria-label={t.language}>
            {FEEDBACK_LOCALES.map((l) => (
              <Link
                key={l}
                href={languageHref(l, context)}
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
        </div>
        <div className={styles.appIdentity}>
          <Image
            unoptimized
            src={app.icon}
            width={56}
            height={56}
            alt=""
            className={styles.icon}
          />
          <div>
            <strong>{app.name}</strong>
            <span>FEEDBACK</span>
          </div>
        </div>
        <h1>{t.title(app.name)}</h1>
        <p>{t.lead}</p>
      </header>
      <div className={styles.feedbackLayout}>
        <FeedbackForm
          app={{ slug: app.slug, name: app.name }}
          locale={locale}
          context={context}
          info={info}
        />
        <aside className={`${styles.contact} ${styles.feedbackAside}`}>
          <FaLeaf size={22} aria-hidden />
          <h2>{t.asideTitle}</h2>
          {info}
          {!context.inApp && (
            <Link
              className={styles.contactLink}
              href={`/apps/${app.slug}/support`}
            >
              {t.faq}
            </Link>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
