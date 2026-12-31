import { AppShell, localeQuery } from "./AppShell";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  FaApple,
  FaArrowRight,
  FaEnvelope,
  FaGooglePlay,
} from "react-icons/fa";
import { appCopy } from "@/constant/appCopy";
import {
  APP_LOCALES,
  isTranslated,
  localizeApp,
  type AppLocale,
} from "@/constant/appLocale";
import { type AppInfo } from "@/constant/apps";
import styles from "./apps.module.css";

export function appMetadata(
  original: AppInfo,
  support = false,
  locale: AppLocale = "ko",
): Metadata {
  const app = localizeApp(original, locale);
  const t = appCopy[locale];
  const title = `${app.name} — ${support ? t.shell.support : app.headline.replace("\n", t.space)}`;
  const description = support ? t.supportMeta(app.name) : app.description;
  const url = `https://yoy0z-maps.com/apps/${app.slug}${support ? "/support" : ""}`;
  return {
    title,
    description,
    alternates: isTranslated(app)
      ? {
          canonical: `${url}?lang=${locale}`,
          languages: {
            ...Object.fromEntries(
              APP_LOCALES.map((l) => [l, `${url}?lang=${l}`]),
            ),
            "x-default": url,
          },
        }
      : { canonical: url },
    openGraph: { title, description, locale: t.ogLocale, type: "website" },
  };
}

type Localized = { app: AppInfo; locale: AppLocale };

function Download({ app, locale }: Localized) {
  const t = appCopy[locale];
  const stores = [
    {
      url: app.storeUrl,
      name: "App Store",
      caption: "Download on the",
      Icon: FaApple,
    },
    {
      url: app.playStoreUrl,
      name: "Google Play",
      caption: "GET IT ON",
      Icon: FaGooglePlay,
    },
    {
      url: app.macUrl,
      name: "macOS",
      caption: "Download for",
      Icon: FaApple,
    },
  ].filter((store) => store.url);

  return stores.length ? (
    <div className={styles.downloads}>
      {stores.map(({ url, name, caption, Icon }) => (
        <a
          key={name}
          className={styles.download}
          href={url!}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.download(app.name, name)}
        >
          <Icon size={29} aria-hidden />
          <span>
            <small>{caption}</small>
            {name}
          </span>
          <FaArrowRight aria-hidden />
        </a>
      ))}
    </div>
  ) : (
    <span className={styles.comingSoon}>{t.comingSoon}</span>
  );
}

function Support({ app, locale }: Localized) {
  const t = appCopy[locale];
  return (
    <section
      id="support"
      className={styles.support}
      aria-labelledby="support-title"
    >
      <div className={styles.sectionHeading}>
        <span className={styles.eyebrow}>HERE TO HELP</span>
        <h2 id="support-title">{t.helpTitle}</h2>
        <p>{t.helpLead}</p>
      </div>
      <div className={styles.supportGrid}>
        <div>
          {app.faqs.map(([question, answer]) => (
            <details key={question} className={styles.faq}>
              <summary>
                {question}
                <span aria-hidden>+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <aside className={styles.contact}>
          <FaEnvelope size={25} aria-hidden />
          <h3>{t.contact}</h3>
          <p>
            {t.contactLead[0]}
            <br />
            {t.contactLead[1]}
          </p>
          <a
            className={styles.contactLink}
            href={`mailto:work.johnhan@gmail.com?subject=${encodeURIComponent(t.mailSubject(app.name))}&body=${encodeURIComponent(t.mailBody(app.name))}`}
          >
            {t.email} <FaArrowRight aria-hidden />
          </a>
          <a className={styles.email} href="mailto:work.johnhan@gmail.com">
            work.johnhan@gmail.com
          </a>
          <Link
            className={styles.contactLink}
            href={`/apps/${app.slug}/feedback${localeQuery(locale)}`}
          >
            {t.feedback} <FaArrowRight aria-hidden />
          </Link>
          <p className={styles.note}>{t.contactNote}</p>
        </aside>
      </div>
    </section>
  );
}

function Licenses({ licenses }: { licenses: AppInfo["licenses"] }) {
  if (!licenses?.length) return null;
  return (
    <section
      id="licenses"
      className={styles.licenses}
      aria-labelledby="licenses-title"
    >
      <h2 id="licenses-title">Open Source Licenses</h2>
      {licenses.map(({ name, description, copyright, license, url, text }) => (
        <article key={name} lang="en">
          <h3>{name}</h3>
          <p>{copyright}</p>
          <p>{license}</p>
          <p>{description}</p>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {url.replace("https://", "")} ↗
          </a>
          <pre>{text}</pre>
        </article>
      ))}
    </section>
  );
}

/** Without `locale` the page is Korean only, with no language picker. */
export function AppPage({
  app: original,
  supportOnly = false,
  locale = "ko",
}: {
  app: AppInfo;
  supportOnly?: boolean;
  locale?: AppLocale;
}) {
  const app = localizeApp(original, locale);
  const t = appCopy[locale];
  const released = Boolean(app.storeUrl || app.macUrl);
  // Mac screenshots are landscape; phone ones are portrait.
  const landscape = Boolean(app.macUrl);
  const [width, height] = landscape ? [1440, 800] : [320, 640];
  return (
    <AppShell
      app={app}
      lang={locale}
      labels={t.shell}
      languages={isTranslated(app)}
    >
      {supportOnly ? (
        <div className={styles.supportIntro}>
          <Link href={`/apps/${app.slug}${localeQuery(locale)}`}>
            {t.back(app.name)}
          </Link>
          <Image
            unoptimized
            src={app.icon}
            width={64}
            height={64}
            alt=""
            className={styles.icon}
          />
          <h1>{t.supportTitle(app.name)}</h1>
          <p>{t.supportLead}</p>
        </div>
      ) : (
        <>
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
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
                  <strong>{app.name}</strong>
                  <span>{app.eyebrow}</span>
                </div>
              </div>
              <h1>{app.headline}</h1>
              <p>{app.description}</p>
              <div className={styles.heroActions}>
                <Download app={app} locale={locale} />
                <a href="#features" className={styles.textLink}>
                  {t.more}
                </a>
                {app.repoUrl && (
                  <a
                    href={app.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.textLink}
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
              <span className={styles.heroNote}>
                {app.requirements ??
                  (app.playStoreUrl
                    ? t.onBoth
                    : app.storeUrl
                      ? t.onIphone
                      : t.soon)}
              </span>
            </div>
            <div className={styles.heroVisual}>
              <span className={styles.visualLabel}>
                {app.name} <span>IN YOUR EVERYDAY</span>
              </span>
              {app.hero ? (
                <Image
                  unoptimized
                  priority
                  src={app.hero.src}
                  alt={app.hero.alt}
                  width={1500}
                  height={1440}
                  className={styles.heroOverview}
                />
              ) : (
                <Image
                  unoptimized
                  priority
                  src={app.screens[0]}
                  alt={t.screenAlt(app.name, 1)}
                  width={width}
                  height={height}
                  className={`${styles.heroScreen} ${landscape ? styles.landscape : ""}`}
                />
              )}
              <span className={styles.visualFoot}>
                {app.visualFoot ?? t.visualFoot}
              </span>
            </div>
          </section>
          <section
            id="features"
            className={styles.features}
            aria-labelledby="features-title"
          >
            <div className={styles.sectionHeading}>
              <span className={styles.eyebrow}>MADE FOR YOUR EVERYDAY</span>
              <h2 id="features-title">{t.features}</h2>
            </div>
            <div className={styles.featureGrid}>
              {app.features.map(([title, description], index) => (
                <article key={title}>
                  <span className={styles.number}>0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </section>
          {app.plugins && (
            <section
              className={styles.features}
              aria-labelledby="plugins-title"
            >
              <div className={styles.sectionHeading}>
                <span className={styles.eyebrow}>ADD ONLY WHAT YOU NEED</span>
                <h2 id="plugins-title">필요한 기능만, 플러그인으로.</h2>
                <p>
                  앱 안의 플러그인 스토어에서 골라 설치하세요. 새 플러그인도 앱
                  업데이트 없이 바로 쓸 수 있어요.
                </p>
              </div>
              <div className={styles.pluginGrid}>
                {app.plugins.map(({ name, description, image }) => (
                  <article key={name}>
                    <Image
                      unoptimized
                      src={image}
                      alt={`${name} 플러그인 화면`}
                      width={1200}
                      height={750}
                    />
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
          <section className={styles.gallery} aria-labelledby="gallery-title">
            <div className={styles.sectionHeading}>
              <span className={styles.eyebrow}>A CLOSER LOOK</span>
              <h2 id="gallery-title">{t.gallery(app.name)}</h2>
              <p>
                {released ? t.galleryReleased : t.galleryPreview}
                {t.space}
                {t.galleryHint}
              </p>
            </div>
            <div
              className={`${styles.screenTrack} ${landscape ? styles.landscape : ""}`}
            >
              {app.screens.map((src, i) => (
                <figure key={src}>
                  <a
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.openScreen(app.name, i + 1)}
                  >
                    <Image
                      unoptimized
                      src={src}
                      alt={t.screenAlt(app.name, i + 1)}
                      width={width}
                      height={height}
                      className={styles.galleryScreen}
                    />
                  </a>
                  <figcaption>
                    <span>{String(i + 1).padStart(2, "0")}</span> {app.name}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </>
      )}
      <Support app={app} locale={locale} />
      {!supportOnly && (
        <section className={styles.closing}>
          <div>
            <span className={styles.eyebrow}>MAKE IT A DAILY THING</span>
            <h2>{app.closing ?? t.closing(app.name)}</h2>
          </div>
          <Download app={app} locale={locale} />
        </section>
      )}
      {!supportOnly && <Licenses licenses={app.licenses} />}
    </AppShell>
  );
}
