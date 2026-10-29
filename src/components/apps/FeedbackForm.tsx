"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaArrowRight,
  FaCamera,
  FaLeaf,
  FaSeedling,
  FaTimes,
} from "react-icons/fa";
import type { AppInfo } from "@/constant/apps";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_MESSAGE_MAX,
  FEEDBACK_MESSAGE_MIN,
  FEEDBACK_RATING_FACES,
  FEEDBACK_SCREENSHOT_MAX,
  type FeedbackCategory,
  type FeedbackContext,
  type FeedbackLocale,
} from "@/constant/feedback";
import { feedbackCopy } from "@/constant/feedbackCopy";
import { compressScreenshot } from "@/lib/feedback/screenshot";
import styles from "./apps.module.css";

type Status = "idle" | "sending" | "sent";
type Screenshot = { id: number; blob: Blob; url: string };

export function FeedbackForm({
  app,
  locale,
  context,
  info,
}: {
  app: Pick<AppInfo, "slug" | "name">;
  locale: FeedbackLocale;
  context: FeedbackContext;
  info: ReactNode;
}) {
  const t = feedbackCopy[locale];
  const [category, setCategory] = useState<FeedbackCategory>("bug");
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [processing, setProcessing] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const nextId = useRef(0);

  async function addScreenshots(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    // Clear the input so picking the same photo again still fires onChange.
    event.currentTarget.value = "";
    if (!files.length) return;
    const room = FEEDBACK_SCREENSHOT_MAX - screenshots.length;
    setProcessing(true);
    const results = await Promise.allSettled(
      files.slice(0, room).map(compressScreenshot),
    );
    const added = results.flatMap((result) =>
      result.status === "fulfilled"
        ? [
            {
              id: nextId.current++,
              blob: result.value,
              url: URL.createObjectURL(result.value),
            },
          ]
        : [],
    );
    setScreenshots((current) => [...current, ...added]);
    setProcessing(false);
    setError(
      added.length < results.length
        ? t.errors.imageFailed
        : files.length > room
          ? t.tooManyScreenshots(FEEDBACK_SCREENSHOT_MAX)
          : "",
    );
  }

  function removeScreenshot(id: number) {
    setScreenshots((current) =>
      current.filter((shot) => {
        if (shot.id === id) URL.revokeObjectURL(shot.url);
        return shot.id !== id;
      }),
    );
  }

  function clearScreenshots() {
    screenshots.forEach((shot) => URL.revokeObjectURL(shot.url));
    setScreenshots([]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || processing) return;
    if (message.trim().length < FEEDBACK_MESSAGE_MIN) {
      setError(t.tooShort(FEEDBACK_MESSAGE_MIN));
      return;
    }
    setStatus("sending");
    setError("");
    const body = new FormData();
    body.append(
      "payload",
      JSON.stringify({
        app: app.slug,
        locale,
        category,
        rating,
        message,
        email: email.trim(),
        website,
        context,
      }),
    );
    screenshots.forEach((shot, index) =>
      body.append("screenshots", shot.blob, `screenshot-${index + 1}.jpg`),
    );
    try {
      const response = await fetch("/api/feedback", { method: "POST", body });
      if (response.ok) {
        clearScreenshots();
        return setStatus("sent");
      }
      setStatus("idle");
      setError(
        {
          400: t.errors.invalid,
          413: t.errors.tooLarge,
          429: t.errors.rateLimited,
        }[response.status] ?? t.errors.failed,
      );
    } catch {
      setStatus("idle");
      setError(t.errors.failed);
    }
  }

  function reset() {
    setCategory("bug");
    setRating(null);
    setMessage("");
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div className={styles.feedbackDone} role="status">
        <span className={styles.feedbackSprout} aria-hidden>
          <FaSeedling size={30} />
        </span>
        <h2>{t.doneTitle}</h2>
        <p>
          {t.doneBody(app.name)}
          {email && t.doneEmail}
        </p>
        <div className={styles.feedbackDoneActions}>
          <button
            type="button"
            className={styles.feedbackGhost}
            onClick={reset}
          >
            {t.again}
          </button>
          {!context.inApp && (
            <Link className={styles.contactLink} href={`/apps/${app.slug}`}>
              {t.viewApp(app.name)} <FaArrowRight aria-hidden />
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className={styles.feedbackForm} onSubmit={submit} noValidate>
      {/* Plain headings instead of fieldset/legend: WebKit pins a legend to the card's top border. */}
      <div
        className={styles.feedbackField}
        role="radiogroup"
        aria-labelledby="feedback-category-label"
      >
        <span id="feedback-category-label" className={styles.feedbackLegend}>
          {t.categoryLegend}
        </span>
        <div className={styles.feedbackChips}>
          {FEEDBACK_CATEGORIES.map((item) => (
            <label key={item.value} className={styles.feedbackChip}>
              <input
                type="radio"
                name="category"
                value={item.value}
                checked={category === item.value}
                onChange={() => setCategory(item.value)}
              />
              <span>
                <span className={styles.feedbackEmoji} aria-hidden>
                  {item.emoji}
                </span>{" "}
                {t.categories[item.value][0]}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div
        className={styles.feedbackField}
        role="radiogroup"
        aria-labelledby="feedback-rating-label"
      >
        <span id="feedback-rating-label" className={styles.feedbackLegend}>
          {t.ratingLegend(app.name)} <small>{t.optional}</small>
        </span>
        <div className={styles.feedbackRating}>
          {t.ratings.map((label, index) => (
            <label key={label} className={styles.feedbackChip}>
              <input
                type="radio"
                name="rating"
                value={index + 1}
                checked={rating === index + 1}
                onChange={() => setRating(index + 1)}
                // Selecting the same score again clears the optional rating.
                onClick={() => rating === index + 1 && setRating(null)}
              />
              <span>
                <span className={styles.feedbackFace} aria-hidden>
                  {FEEDBACK_RATING_FACES[index]}
                </span>
                <strong>{index + 1}</strong>
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.feedbackField}>
        <label htmlFor="feedback-message">
          {t.message} <small>{t.required}</small>
        </label>
        <textarea
          id="feedback-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t.categories[category][1]}
          maxLength={FEEDBACK_MESSAGE_MAX}
          rows={7}
          required
          aria-describedby="feedback-count"
        />
        <span id="feedback-count" className={styles.feedbackCount}>
          {message.length.toLocaleString()} /{" "}
          {FEEDBACK_MESSAGE_MAX.toLocaleString()}
        </span>
      </div>

      <div className={styles.feedbackField}>
        <span id="feedback-shots-label" className={styles.feedbackLegend}>
          {t.screenshots} <small>{t.optional}</small>
        </span>
        <div className={styles.feedbackShots}>
          {screenshots.map((shot, index) => (
            <div key={shot.id} className={styles.feedbackShot}>
              <Image
                unoptimized
                fill
                src={shot.url}
                alt={`${t.screenshots} ${index + 1}`}
              />
              <button
                type="button"
                aria-label={t.removeScreenshot(index + 1)}
                onClick={() => removeScreenshot(shot.id)}
              >
                <FaTimes aria-hidden />
              </button>
            </div>
          ))}
          {screenshots.length < FEEDBACK_SCREENSHOT_MAX && (
            <label className={styles.feedbackShotAdd}>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={processing}
                onChange={addScreenshots}
                aria-labelledby="feedback-shots-label"
                aria-describedby="feedback-shots-hint"
              />
              <span>
                <FaCamera aria-hidden />
                {t.addScreenshot}
                <small>
                  {screenshots.length}/{FEEDBACK_SCREENSHOT_MAX}
                </small>
              </span>
            </label>
          )}
        </div>
        <span id="feedback-shots-hint" className={styles.feedbackHint}>
          {t.screenshotHint(FEEDBACK_SCREENSHOT_MAX)}
        </span>
      </div>

      <div className={styles.feedbackField}>
        <label htmlFor="feedback-email">
          {t.email} <small>{t.optional}</small>
        </label>
        <input
          id="feedback-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          maxLength={120}
        />
      </div>

      <div className={styles.feedbackTrap} aria-hidden>
        <label htmlFor="feedback-website">Website</label>
        <input
          id="feedback-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <details className={styles.feedbackMobileInfo}>
        <summary>
          <FaLeaf aria-hidden /> {t.asideTitle}
        </summary>
        {info}
      </details>

      <div className={styles.feedbackSubmitBar}>
        {error && (
          <p className={styles.feedbackError} role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={styles.feedbackSubmit}
          disabled={status === "sending" || processing}
        >
          {status === "sending" ? t.sending : t.submit}
          <FaArrowRight aria-hidden />
        </button>
      </div>
    </form>
  );
}
