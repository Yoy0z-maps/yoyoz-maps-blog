"use client";

import { useRouter } from "next/navigation";
import { FaChevronDown, FaGlobeAsia } from "react-icons/fa";
import styles from "./apps.module.css";

// Phone-only language picker: an invisible native <select> over a pill opens the OS picker.
export function FeedbackLanguageSelect({
  label,
  value,
  options,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string }[];
}) {
  const router = useRouter();
  return (
    <span className={styles.feedbackLangSelect}>
      <FaGlobeAsia aria-hidden />
      <span aria-hidden>{options.find((o) => o.value === value)?.label}</span>
      <FaChevronDown aria-hidden />
      <select
        key={value}
        aria-label={label}
        defaultValue={value}
        onChange={(event) => {
          const next = options.find((o) => o.value === event.target.value);
          if (next) router.replace(next.href, { scroll: false });
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} lang={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}
