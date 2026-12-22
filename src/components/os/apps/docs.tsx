/* eslint-disable @next/next/no-img-element */
"use client";

import type { ReactNode } from "react";
import { apps } from "@/constant/apps";
import { CERTIFICATIONS, EDUCATION } from "@/constant/credentials";
import { EXPERIENCES } from "@/constant/experiences";
import { projects } from "@/constant/projects";
import { AVATAR, FULL_NAME } from "../constants";
import { openUrl } from "../fsops";
import { l3 } from "../i18n";
import type { DocSpec, L3, Lang } from "../types";

export type RenderedDoc = { pages: ReactNode[] } | null;

const T = {
  intro: l3(
    "안녕하세요 Yoy0z-maps의 블로그에 오신 것을 환영합니다! 저는 메이커로서 무언가 혁신적인 것을 창작하는 것을 좋아하며, 개발자로서는 새로운 기술을 배우는 것을 좋아하고, 해결사로서 문제가 있다면 그 문제에 깊게 고민하고 해결방안을 찾는 것을 즐깁니다. 이 블로그가 당신의 바쁜 하루 속에 잠시나마 영감을 줄 수 있는 쉼표가 되길 바랍니다.",
    "Welcome to the blog of Yoy0z-maps! As a maker, I love creating innovative things. As a developer, I enjoy learning new technologies. And as a problem solver, I find joy in diving deep into challenges and discovering solutions. I hope this blog can be a small pause of inspiration in your busy day.",
    "欢迎来到 Yoy0z-maps 的博客！作为创造者，我喜欢创造具有创新性的东西；作为开发者，我乐于学习新技术；作为问题解决者，我享受深入思考问题并找到解决方案的过程。希望这个博客能成为你忙碌一天中带来灵感的小小停顿。",
  ),
  experience: l3("경력", "Experience", "工作经历"),
  education: l3("학력", "Education", "教育背景"),
  certifications: l3("자격증", "Certifications", "资格证书"),
  technologies: l3("기술 스택", "Technologies", "技术栈"),
  design: l3("디자인 도구", "Design Tools", "设计工具"),
  contact: l3("연락처", "Contact", "联系方式"),
  thesis: l3("졸업 논문", "Thesis", "毕业论文"),
  features: l3("주요 기능", "Features", "主要功能"),
  plugins: l3("플러그인", "Plugins", "插件"),
  faq: l3("자주 묻는 질문", "FAQ", "常见问题"),
  screenshots: l3("스크린샷", "Screenshots", "截图"),
  store: l3("다운로드", "Download", "下载"),
  website: l3("웹사이트", "Website", "网站"),
  privacy: l3("개인정보처리방침", "Privacy Policy", "隐私政策"),
  stack: l3("사용 기술", "Built with", "使用技术"),
  visit: l3("프로젝트 보기", "View Project", "查看项目"),
  readMore: l3("Velog에서 전체 글 읽기", "Read the full post on Velog", "在 Velog 上阅读全文"),
  published: l3("발행일", "Published", "发布日期"),
  contentNote: l3(
    "",
    "App descriptions are available in Korean.",
    "应用介绍仅提供韩文版本。",
  ),
};

const pick = (v: L3, lang: Lang) => v[lang];

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="os-selectable relative mx-auto flex min-h-[905px] w-[640px] flex-col overflow-hidden pb-[72px] bg-white px-[56px] py-[52px] text-[13px] leading-[1.65] text-[#222] shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
      {children}
    </div>
  );
}

function H({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 mt-6 border-b-2 border-[#E95420] pb-1 text-[15px] font-bold tracking-wide text-[#111] first:mt-0">
      {children}
    </h2>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-[#f1ece9] px-2 py-[1px] text-[11px] text-[#6b3a26]">{children}</span>;
}

function LinkButton({ href, children, primary }: { href: string; children: ReactNode; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => openUrl(href)}
      className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold ${
        primary ? "bg-[#E95420] text-white hover:bg-[#d24a1b]" : "border border-[#ddd] text-[#333] hover:bg-[#f5f5f5]"
      }`}
    >
      {children}
    </button>
  );
}

function Footer({ n, total, label }: { n: number; total: number; label: string }) {
  return (
    <div className="absolute inset-x-[56px] bottom-[28px] flex justify-between border-t border-[#eee] pt-2 text-[10px] text-[#999]">
      <span>{label}</span>
      <span>
        {n} / {total}
      </span>
    </div>
  );
}

function withFooters(pages: ReactNode[], label: string) {
  return pages.map((page, i) => (
    <Page key={i}>
      {page}
      <Footer n={i + 1} total={pages.length} label={label} />
    </Page>
  ));
}

function aboutDoc(lang: Lang) {
  const ko = lang === "ko";
  const tech = ["React", "Next.js", "TypeScript", "Tailwind CSS", "Django", "FastAPI", "AWS"];
  const design = ["Figma", "After Effects", "Photoshop", "Illustrator"];
  const page1 = (
    <>
      <div className="flex items-center gap-6">
        <img src={AVATAR} alt="" className="h-[110px] w-[110px] rounded-full object-cover" />
        <div>
          <h1 className="text-[34px] font-light leading-tight tracking-tight text-[#111]">{FULL_NAME}</h1>
          <p className="text-[16px] font-medium text-[#E95420]">Maker · Developer · Fixer</p>
          <p className="mt-1 text-[12px] text-[#777]">work.johnhan@gmail.com · github.com/Yoy0z-maps</p>
        </div>
      </div>
      <p className="mt-6 text-[13.5px] leading-[1.8] text-[#333]">{pick(T.intro, lang)}</p>
      <H>{pick(T.technologies, lang)}</H>
      <div className="flex flex-wrap gap-1.5">
        {tech.map((x) => (
          <Chip key={x}>{x}</Chip>
        ))}
      </div>
      <H>{pick(T.design, lang)}</H>
      <div className="flex flex-wrap gap-1.5">
        {design.map((x) => (
          <Chip key={x}>{x}</Chip>
        ))}
      </div>
      <H>{pick(T.education, lang)}</H>
      {EDUCATION.map((e) => (
        <div key={e.school_en}>
          <div className="flex justify-between">
            <p className="font-bold">{ko ? e.school_ko : e.school_en}</p>
            <p className="text-[#888]">{e.period}</p>
          </div>
          <p>
            {ko ? e.major_ko : e.major_en} · GPA {e.gpa}
          </p>
          <p className="mt-2 text-[12px] font-bold text-[#555]">
            {pick(T.thesis, lang)} — {ko ? e.thesis.title_ko : e.thesis.title_en}
          </p>
          <p className="text-[12px] text-[#555]">{ko ? e.thesis.description_ko : e.thesis.description_en}</p>
        </div>
      ))}
    </>
  );
  const page2 = (
    <>
      <H>{pick(T.experience, lang)}</H>
      <div className="space-y-4">
        {EXPERIENCES.map((x) => (
          <div key={x.company + x.year}>
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-bold text-[#111]">
                {x.role} <span className="font-normal text-[#E95420]">@ {x.company}</span>
              </p>
              <p className="shrink-0 text-[12px] text-[#888]">{x.year}</p>
            </div>
            <p className="text-[12.5px] text-[#444]">{ko ? x.description_ko : x.description_en}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {x.technologies.map((tch) => (
                <Chip key={tch}>{tch}</Chip>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
  const page3 = (
    <>
      <H>{pick(T.certifications, lang)}</H>
      <div className="space-y-2">
        {CERTIFICATIONS.map((c) => (
          <div key={c.name_en} className="flex items-baseline justify-between">
            <p>
              <span className="font-bold">{ko ? c.name_ko : c.name_en}</span>
              {"level_ko" in c && <span className="text-[#E95420]"> {ko ? c.level_ko : c.level_en}</span>}
              <span className="text-[#888]"> · {ko ? c.issuer_ko : c.issuer_en}</span>
            </p>
            <p className="text-[12px] text-[#888]">{c.date}</p>
          </div>
        ))}
      </div>
      <H>{pick(T.contact, lang)}</H>
      <div className="space-y-1">
        <p>✉ work.johnhan@gmail.com</p>
        <p>⌂ 91, Geumsan-ro, Gunpo-si, Gyeonggi-do, Republic of Korea</p>
      </div>
      <div className="mt-5 flex gap-2">
        <LinkButton href="https://github.com/Yoy0z-maps" primary>
          GitHub
        </LinkButton>
        <LinkButton href="https://velog.io/@yoy0z-maps">Velog</LinkButton>
        <LinkButton href="/">yoyoz-maps blog</LinkButton>
      </div>
    </>
  );
  return withFooters([page1, page2, page3], FULL_NAME);
}

function appDoc(slug: string, lang: Lang) {
  const app = apps.find((a) => a.slug === slug);
  if (!app) return null;
  const note = pick(T.contentNote, lang);
  const page1 = (
    <>
      <div className="flex items-center gap-5">
        <img src={app.icon} alt="" className="h-[84px] w-[84px] rounded-[22%] shadow-md" />
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em]" style={{ color: app.accent }}>
            {app.eyebrow}
          </p>
          <h1 className="text-[30px] font-bold leading-tight text-[#111]">{app.name}</h1>
        </div>
      </div>
      <div className="mt-6 rounded-[14px] p-5" style={{ background: app.soft }}>
        <p className="whitespace-pre-line text-[21px] font-bold leading-snug text-[#111]">{app.headline}</p>
        <p className="mt-3 text-[13px] text-[#444]">{app.description}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {app.storeUrl && (
          <LinkButton href={app.storeUrl} primary>
            App Store
          </LinkButton>
        )}
        {app.playStoreUrl && <LinkButton href={app.playStoreUrl}>Google Play</LinkButton>}
        {app.macUrl && (
          <LinkButton href={app.macUrl} primary>
            macOS
          </LinkButton>
        )}
        {app.repoUrl && <LinkButton href={app.repoUrl}>GitHub</LinkButton>}
        <LinkButton href={`/apps/${app.slug}`}>{pick(T.website, lang)}</LinkButton>
        {app.privacy && <LinkButton href={app.privacy}>{pick(T.privacy, lang)}</LinkButton>}
      </div>
      <H>{pick(T.features, lang)}</H>
      <div className="space-y-3">
        {app.features.map(([title, body], i) => (
          <div key={title} className="flex gap-3">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ background: app.accent }}
            >
              {i + 1}
            </span>
            <div>
              <p className="font-bold text-[#111]">{title}</p>
              <p className="text-[12.5px] text-[#555]">{body}</p>
            </div>
          </div>
        ))}
      </div>
      {note && <p className="mt-6 text-[11px] italic text-[#999]">{note}</p>}
    </>
  );
  const page2 = (
    <>
      <H>{pick(T.screenshots, lang)}</H>
      <div className="flex gap-2.5">
        {app.screens.slice(0, 4).map((src, i) => (
          <figure key={src} className="flex-1">
            <img src={src} alt="" className="w-full rounded-[10px] border border-[#eee] object-cover" />
            <figcaption className="mt-1 text-center text-[10px] text-[#777]">{app.screenLabels[i]}</figcaption>
          </figure>
        ))}
      </div>
      <H>{pick(T.faq, lang)}</H>
      <div className="space-y-3">
        {app.faqs.slice(0, 4).map(([q, a]) => (
          <div key={q}>
            <p className="font-bold text-[#111]">Q. {q}</p>
            <p className="text-[12.5px] text-[#555]">{a}</p>
          </div>
        ))}
      </div>
    </>
  );
  const pluginPage = app.plugins && (
    <>
      <H>{pick(T.plugins, lang)}</H>
      <div className="space-y-4">
        {app.plugins.map(({ name, description, image }) => (
          <div key={name} className="flex items-center gap-4">
            <img src={image} alt="" className="w-[208px] shrink-0 rounded-[10px]" />
            <div>
              <p className="font-bold text-[#111]">{name}</p>
              <p className="text-[12.5px] text-[#555]">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
  return withFooters(pluginPage ? [page1, pluginPage, page2] : [page1, page2], app.name);
}

function projectDoc(id: string, lang: Lang) {
  const project = projects.find((p) => p.id === id);
  if (!project) return null;
  return withFooters(
    [
      <>
        <p className="text-[12px] font-bold tracking-[0.2em] text-[#E95420]">PROJECT {project.id}</p>
        <h1 className="mt-1 text-[32px] font-bold leading-tight text-[#111]">{project.title}</h1>
        <img
          src={project.image}
          alt=""
          className="mt-5 h-[300px] w-full rounded-[12px] border border-[#eee] object-cover"
        />
        <p className="mt-5 text-[14px] leading-[1.8] text-[#333]">{project.description}</p>
        <H>{pick(T.stack, lang)}</H>
        <div className="flex flex-wrap gap-1.5">
          {project.skills.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
        <div className="mt-6">
          <LinkButton href={project.link} primary>
            {pick(T.visit, lang)} ↗
          </LinkButton>
          <p className="mt-2 break-all text-[11px] text-[#999]">{project.link}</p>
        </div>
      </>,
    ],
    "Projects",
  );
}

function postDoc(spec: Extract<DocSpec, { type: "post" }>, lang: Lang) {
  const post = spec.post;
  const date = post.isoDate?.split("T")[0] ?? "";
  return withFooters(
    [
      <>
        <div className="flex flex-wrap gap-1.5">
          {post.tags?.map((tag) => (
            <Chip key={tag}>#{tag}</Chip>
          ))}
        </div>
        <h1 className="mt-3 text-[28px] font-bold leading-tight text-[#111]">{post.title}</h1>
        <p className="mt-2 text-[12px] text-[#888]">
          yoy0z-maps · {pick(T.published, lang)} {date}
        </p>
        {post.thumbnail && (
          <img
            src={post.thumbnail}
            alt=""
            className="mt-5 max-h-[330px] w-full rounded-[12px] border border-[#eee] object-cover"
          />
        )}
        <p className="mt-5 text-[14px] leading-[1.9] text-[#333]">{post.description}…</p>
        <div className="mt-6">
          <LinkButton href={post.link} primary>
            {pick(T.readMore, lang)} →
          </LinkButton>
        </div>
      </>,
    ],
    "velog.io/@yoy0z-maps",
  );
}

export function renderDoc(spec: DocSpec | undefined, lang: Lang): ReactNode[] | null {
  if (!spec) return null;
  switch (spec.type) {
    case "about":
      return aboutDoc(lang);
    case "app":
      return appDoc(spec.slug, lang);
    case "project":
      return projectDoc(spec.id, lang);
    case "post":
      return spec.post ? postDoc(spec, lang) : null;
  }
}
