"use client";

import { useRouter } from "next/navigation";
import { FaChevronDown, FaGlobeAsia } from "react-icons/fa";
import styles from "./apps.module.css";

// Language picker, phone-only on the feedback page: an invisible native <select> over a pill opens the OS picker.
export function FeedbackLanguageSelect({
  label,
  value,
  options,
  className = styles.feedbackLangSelect,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string }[];
  className?: string;
}) {
  const router = useRouter();
  return (
    <span className={className}>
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
