/* eslint-disable @next/next/no-img-element */
"use client";

import { useId, type ReactNode } from "react";
import {
  MdApps,
  MdMenuBook,
  MdArrowOutward,
  MdCode,
  MdDescription,
  MdDesktopWindows,
  MdDownload,
  MdEditNote,
  MdFlight,
  MdFolder,
  MdHome,
  MdImage,
  MdLanguage,
  MdMusicNote,
  MdPhotoLibrary,
  MdPictureAsPdf,
  MdPlace,
  MdPublic,
  MdRssFeed,
  MdSettings,
  MdStorage,
} from "react-icons/md";
import { FaBomb, FaChessKnight, FaGithub } from "react-icons/fa";
import { fileTypeOf } from "./filetypes";
import type { AppInfo } from "@/constant/apps";
import type { AppId, FolderGlyph, FsNode } from "./types";

export function Logo({ size = 64, ring = false }: { size?: number; ring?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="30" fill="#E95420" />
      {ring && (
        <circle cx="32" cy="32" r="25" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
      )}
      <path
        d="M19 21l9.5 13.5V45h7V34.5L45 21h-8l-5 7.6-5-7.6z"
        fill="#fff"
      />
      <circle cx="47.5" cy="43" r="3.2" fill="#fff" />
    </svg>
  );
}

const GLYPHS: Record<FolderGlyph, ReactNode> = {
  home: <MdHome />,
  desktop: <MdDesktopWindows />,
  documents: <MdDescription />,
  downloads: <MdDownload />,
  music: <MdMusicNote />,
  pictures: <MdImage />,
  apps: <MdApps />,
  projects: <MdCode />,
  blog: <MdRssFeed />,
  trip: <MdFlight />,
  country: <MdPlace />,
  screenshots: <MdPhotoLibrary />,
  repo: <FaGithub />,
  root: <MdStorage />,
};

const uid = (raw: string) => raw.replace(/[^a-zA-Z0-9]/g, "");

function FolderSvg({ size }: { size: number }) {
  const id = uid(useId());
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C2501F" />
          <stop offset="1" stopColor="#9C3A14" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7884F" />
          <stop offset="1" stopColor="#E3561F" />
        </linearGradient>
      </defs>
      <path
        d="M5 15a4 4 0 0 1 4-4h14.5l5 5H55a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"
        fill={`url(#${id}b)`}
      />
      <rect x="7" y="18.5" width="50" height="6" rx="1.5" fill="#fff" opacity="0.9" />
      <rect x="5" y="21" width="54" height="35" rx="4" fill={`url(#${id}f)`} />
      <rect x="5" y="21" width="54" height="1.4" rx="0.7" fill="#fff" opacity="0.45" />
    </svg>
  );
}

function PageSvg({ size, children }: { size: number; children?: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M14 4h25l13 13v41a2.5 2.5 0 0 1-2.5 2.5h-35.5A2.5 2.5 0 0 1 12 58V6.5A2.5 2.5 0 0 1 14 4z"
        fill="#fdfdfd"
        stroke="rgba(0,0,0,0.22)"
      />
      <path d="M39 4v10.5a2.5 2.5 0 0 0 2.5 2.5H52z" fill="#dcdcdc" />
      {children}
    </svg>
  );
}

export function TrashSvg({ size, full }: { size: number; full: boolean }) {
  const id = uid(useId());
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d949b" />
          <stop offset="0.5" stopColor="#b6bcc2" />
          <stop offset="1" stopColor="#8d949b" />
        </linearGradient>
      </defs>
      {full && (
        <g>
          <rect x="18" y="6" width="16" height="20" rx="1.5" fill="#fff" stroke="#ccc" transform="rotate(-14 26 16)" />
          <rect x="30" y="5" width="15" height="20" rx="1.5" fill="#f3f3f3" stroke="#ccc" transform="rotate(10 37 15)" />
        </g>
      )}
      <path d="M14 19h36l-3.2 37.5a4 4 0 0 1-4 3.5H21.2a4 4 0 0 1-4-3.5z" fill={`url(#${id}t)`} />
      <rect x="10" y="14" width="44" height="7" rx="2.5" fill="#6f767d" />
      {[24, 32, 40].map((x) => (
        <rect key={x} x={x - 1.2} y="26" width="2.4" height="27" rx="1.2" fill="#000" opacity="0.18" />
      ))}
    </svg>
  );
}

export function FileIcon({
  node,
  size = 64,
  trashFull = false,
}: {
  node: FsNode | { id: "special:trash" } | { id: "special:home" };
  size?: number;
  trashFull?: boolean;
}) {
  if (node.id === "special:trash" || node.id === "trash")
    return <TrashSvg size={size} full={trashFull} />;
  const n = node as FsNode;
  const glyphSize = size * 0.34;

  if (node.id === "special:home" || n.kind === "folder") {
    const glyph = node.id === "special:home" ? "home" : n.glyph;
    return (
      <span className="relative inline-block" style={{ width: size, height: size }}>
        <FolderSvg size={size} />
        {glyph && (
          <span
            className="absolute left-1/2 -translate-x-1/2 text-[#8a2f0b] opacity-60"
            style={{ top: size * 0.4, fontSize: glyphSize }}
          >
            {GLYPHS[glyph]}
          </span>
        )}
        {n.emblem && (
          <img
            src={n.emblem}
            alt=""
            className="absolute rounded-[22%] shadow-md"
            style={{ width: size * 0.42, height: size * 0.42, right: size * 0.02, bottom: size * 0.04 }}
          />
        )}
      </span>
    );
  }

  if (n.kind === "image") {
    return (
      <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        {n.src ? (
          <img
            src={n.src}
            alt=""
            loading="lazy"
            draggable={false}
            className="max-h-full max-w-full rounded-[3px] border-2 border-white object-cover shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
            style={{ width: size * 0.92, height: size * 0.72 }}
          />
        ) : (
          <MdImage style={{ fontSize: size }} />
        )}
      </span>
    );
  }

  let inner: ReactNode = null;
  const type = n.kind === "text" ? fileTypeOf(n.name) : null;
  if (n.kind === "text" && type?.badge)
    inner = (
      <>
        {[0, 1, 2].map((i) => (
          <rect key={i} x="19" y={22 + i * 5.5} width={i === 2 ? 14 : 26} height="2.2" rx="1.1" fill="#b5b5b5" />
        ))}
        <rect x="12" y="41" width="40" height="13" fill={type.color} />
        <text
          x="32"
          y="51"
          textAnchor="middle"
          fontSize={type.badge.length > 4 ? 7.5 : 10}
          fontWeight="700"
          fill={type.ink ?? "#fff"}
          fontFamily="var(--font-ubuntu), sans-serif"
        >
          {type.badge}
        </text>
      </>
    );
  else if (n.kind === "text")
    inner = [0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x="19" y={24 + i * 5.5} width={i === 5 ? 16 : 26} height="2.2" rx="1.1" fill="#a9a9a9" />
    ));
  if (n.kind === "pdf")
    inner = (
      <>
        {[0, 1, 2].map((i) => (
          <rect key={i} x="19" y={22 + i * 5.5} width="26" height="2.2" rx="1.1" fill="#c2c2c2" />
        ))}
        <rect x="12" y="41" width="40" height="13" fill="#D93025" />
        <text x="32" y="51" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="var(--font-ubuntu), sans-serif">
          PDF
        </text>
      </>
    );

  return (
    <span className="relative inline-block" style={{ width: size, height: size }}>
      <PageSvg size={size}>{inner}</PageSvg>
      {n.kind === "audio" && (
        <span
          className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#ff9a5a] to-[#E95420] text-white shadow"
          style={{ top: size * 0.33, width: size * 0.44, height: size * 0.44, fontSize: size * 0.28 }}
        >
          <MdMusicNote />
        </span>
      )}
      {n.kind === "link" && (
        <>
          <span
            className="absolute left-1/2 -translate-x-1/2 text-[#3584E4]"
            style={{ top: size * 0.3, fontSize: size * 0.42 }}
          >
            <MdLanguage />
          </span>
          <span
            className="absolute flex items-center justify-center rounded-full bg-white text-[#333] shadow"
            style={{ left: size * 0.12, bottom: size * 0.04, width: size * 0.24, height: size * 0.24, fontSize: size * 0.18 }}
          >
            <MdArrowOutward />
          </span>
        </>
      )}
    </span>
  );
}

type AppVisual = { bg: string; glyph: ReactNode; color?: string };

const APP_VISUALS: Record<AppId, AppVisual> = {
  guestbook: { bg: "linear-gradient(145deg,#c084fc,#7c3aed)", glyph: <MdMenuBook />, color: "#fff" },
  files: {
    bg: "linear-gradient(180deg,#f7f7f7,#cfcfcf)",
    glyph: <MdFolder />,
    color: "#E95420",
  },
  terminal: {
    bg: "linear-gradient(180deg,#4a4a4a,#1d1d1d)",
    glyph: (
      <span className="font-[family-name:var(--font-ubuntu-mono)] font-bold leading-none" style={{ fontSize: "0.62em" }}>
        &gt;_
      </span>
    ),
    color: "#fff",
  },
  music: { bg: "linear-gradient(160deg,#ffc35a,#E95420)", glyph: <MdMusicNote />, color: "#fff" },
  editor: { bg: "linear-gradient(180deg,#ffffff,#e4e4e4)", glyph: <MdEditNote />, color: "#3584E4" },
  code: { bg: "linear-gradient(160deg,#2f3a4f,#121722)", glyph: <MdCode />, color: "#5fd3a5" },
  docs: { bg: "linear-gradient(180deg,#ffffff,#e9e9e9)", glyph: <MdPictureAsPdf />, color: "#D93025" },
  images: { bg: "linear-gradient(160deg,#6fd0ff,#2a6fb8)", glyph: <MdImage />, color: "#fff" },
  browser: { bg: "radial-gradient(circle at 30% 25%,#8fd3ff,#3b6ee8 55%,#4b2ba8)", glyph: <MdPublic />, color: "#fff" },
  settings: { bg: "linear-gradient(180deg,#a3a3a3,#5f5f5f)", glyph: <MdSettings />, color: "#fff" },
  chess: {
    bg: "linear-gradient(135deg,#F0D9B5 0 25%,#B58863 25% 50%,#F0D9B5 50% 75%,#B58863 75%)",
    glyph: <FaChessKnight style={{ fontSize: "0.85em", filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.5))" }} />,
    color: "#2b1d12",
  },
  jumpandgrave: {
    bg: "#151b36",
    glyph: <img src="/assets/icons/jump-and-grave.svg" alt="" draggable={false} className="h-full w-full rounded-[24%]" />,
  },
  mines: {
    bg: "linear-gradient(160deg,#7bd88f,#2e8b57)",
    glyph: <FaBomb style={{ fontSize: "0.8em", filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.4))" }} />,
    color: "#1f2a24",
  },
};

export function AppIcon({ app, size = 48 }: { app: AppId; size?: number }) {
  const visual = APP_VISUALS[app];
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-[24%] shadow-[0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]"
      style={{ width: size, height: size, background: visual.bg, color: visual.color, fontSize: size * 0.62 }}
    >
      {visual.glyph}
    </span>
  );
}

/** Icon of one of my published apps, shaped like the built-in app icons. */
export function StoreAppIcon({ app, size = 48 }: { app: AppInfo; size?: number }) {
  return (
    <span
      className="relative inline-flex shrink-0 overflow-hidden rounded-[24%] shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
      style={{ width: size, height: size }}
    >
      <img src={app.icon} alt="" draggable={false} className="h-full w-full object-cover" />
    </span>
  );
}

export function ShowAppsIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {[5, 12, 19].flatMap((y) =>
        [5, 12, 19].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="#fff" />),
      )}
    </svg>
  );
}
