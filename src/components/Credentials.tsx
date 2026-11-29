"use client";

import { motion } from "motion/react";
import { PiCertificate, PiGraduationCap } from "react-icons/pi";
import useLangStore from "@/hook/useLang";
import { CERTIFICATIONS, EDUCATION } from "@/constant/credentials";

function SubHeading({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <motion.h2
      whileInView={{ opacity: 1, y: 0 }}
      initial={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="mb-8 flex items-center justify-center gap-2 font-pretendard text-xl text-theme-light dark:text-theme-dark"
    >
      <Icon className="text-2xl text-red-500" />
      {children}
    </motion.h2>
  );
}

export default function Credentials() {
  const { lang } = useLangStore();
  const isKo = lang === "ko";

  return (
    <div className="w-full border-b border-neutral-800 pb-24">
      <motion.h1
        whileInView={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: -100 }}
        transition={{ duration: 0.5 }}
        className="font-pretendard text-theme-light dark:text-theme-dark my-20 text-center text-4xl"
      >
        Education & Certifications
      </motion.h1>

      <SubHeading icon={PiGraduationCap}>Education</SubHeading>
      <div className="mb-16">
        {EDUCATION.map((edu) => (
          <div
            key={edu.school_en}
            className="mb-8 flex flex-wrap lg:justify-center"
          >
            <motion.div
              whileInView={{ opacity: 1, x: 0 }}
              initial={{ opacity: 0, x: -100 }}
              transition={{ duration: 1 }}
              className="w-full lg:w-1/4"
            >
              <p className="font-pretendard mb-2 text-sm text-neutral-800 dark:text-neutral-400">
                {edu.period}
              </p>
            </motion.div>
            <motion.div
              whileInView={{ opacity: 1, x: 0 }}
              initial={{ opacity: 0, x: 100 }}
              transition={{ duration: 1 }}
              className="w-full max-w-xl lg:w-3/4"
            >
              <h6 className="mb-2 font-semibold font-pretendard text-logo-light dark:text-white">
                {isKo ? edu.school_ko : edu.school_en} -
                <span className="text-sm font-pretendard text-logo-light dark:text-purple-100">
                  {` ${isKo ? edu.major_ko : edu.major_en}`}
                </span>
              </h6>
              <p className="font-pretendard text-neutral-500 dark:text-neutral-400">
                {isKo ? "학점" : "GPA"} {edu.gpa}
              </p>
              {edu.thesis && (
                <div className="mt-6 border-l-2 border-red-500 pl-4">
                  <p className="font-pretendard mb-1 text-xs font-medium uppercase tracking-wider text-red-500">
                    {isKo ? "졸업 논문" : "Thesis"}
                  </p>
                  <p className="font-pretendard mb-2 font-medium text-logo-light dark:text-white">
                    {isKo ? edu.thesis.title_ko : edu.thesis.title_en}
                  </p>
                  <p className="font-pretendard mb-3 text-sm text-neutral-500 dark:text-neutral-400">
                    {isKo
                      ? edu.thesis.description_ko
                      : edu.thesis.description_en}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {edu.thesis.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="font-pretendard rounded bg-red-50 px-2 py-1 text-sm font-medium text-red-500 dark:bg-neutral-900 dark:text-purple-300"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        ))}
      </div>

      <SubHeading icon={PiCertificate}>Certifications</SubHeading>
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CERTIFICATIONS.map((cert, index) => (
          <motion.div
            key={cert.name_en}
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="flex flex-col gap-1 rounded-2xl border-2 border-gray-200 p-5 dark:border-neutral-800"
          >
            <p className="font-pretendard text-sm text-neutral-800 dark:text-neutral-400">
              {cert.date}
            </p>
            <h6 className="font-pretendard font-semibold text-logo-light dark:text-white">
              {isKo ? cert.name_ko : cert.name_en}
            </h6>
            <p className="font-pretendard text-sm text-neutral-500 dark:text-neutral-400">
              {isKo ? cert.issuer_ko : cert.issuer_en}
            </p>
            {cert.level_ko && (
              <span className="mt-2 w-fit rounded bg-red-50 px-2 py-0.5 font-pretendard text-xs font-medium text-red-500 dark:bg-neutral-900 dark:text-purple-300">
                {isKo ? cert.level_ko : cert.level_en}
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
