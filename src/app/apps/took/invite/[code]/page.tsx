import type { Metadata } from "next";
import { Gaegu } from "next/font/google";
import Image from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CopyCode } from "./CopyCode";
import { COPY, inviteLanguage } from "./copy";
import styles from "./invite.module.css";

const hand = Gaegu({ weight: "700", subsets: ["latin"], preload: false });
const IMAGE = "/assets/apps/took/invite.png";
const SITE = "https://www.yoy0z-maps.com";

type Props = {
  params: { code: string };
  searchParams: { lang?: string | string[] };
};

const languageOf = ({ searchParams }: Props) =>
  inviteLanguage(searchParams.lang, headers().get("accept-language"));

// The Took! app sends this address as an invitation. Chat apps turn the Open Graph
// tags into a card, and iPhones with the app open it directly
// (public/.well-known/apple-app-site-association).
export function generateMetadata(props: Props): Metadata {
  const { title, description } = COPY[languageOf(props)];
  const images = [
    { url: `${SITE}${IMAGE}`, width: 1200, height: 630, alt: "Took!" },
  ];
  return {
    title,
    description,
    robots: { index: false },
    openGraph: {
      title,
      description,
      images,
      siteName: "Took!",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function InvitePage(props: Props) {
  if (!/^[A-Za-z0-9]{6,12}$/.test(props.params.code)) notFound();
  const code = props.params.code.toUpperCase();
  const language = languageOf(props);
  const t = COPY[language];
  // The handwriting font has Korean and Latin letters only.
  const written = language === "ko" || language === "en";
  return (
    <main
      lang={language}
      className={`${styles.page} ${written ? `${hand.className} ${styles.written}` : ""}`}
    >
      <Image
        className={styles.picture}
        src={IMAGE}
        width={1200}
        height={630}
        alt=""
        priority
      />
      <h1 className={styles.title}>{t.title}</h1>
      <p>{t.description}</p>
      <section className={styles.card}>
        <p className={styles.soft}>{t.code}</p>
        <p className={`${styles.code} ${hand.className}`}>{code}</p>
        <a className={styles.button} href={`took://join?code=${code}`}>
          {t.open}
        </a>
        <CopyCode code={code} label={t.copy} done={t.copied} />
      </section>
      <p className={styles.soft}>{t.how}</p>
      <p className={styles.soft}>{t.noApp}</p>
    </main>
  );
}
