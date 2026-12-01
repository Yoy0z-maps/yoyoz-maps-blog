import type { Metadata, Viewport } from "next";
import { Ubuntu, Ubuntu_Mono } from "next/font/google";
import fs from "node:fs/promises";
import path from "node:path";

import OsRoot from "@/components/os/OsRoot";
import { DEFAULT_BLOG_THUMBNAIL } from "@/constant/blog";
import type { BlogPost } from "@/types/post";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-ubuntu",
  display: "swap",
});

const ubuntuMono = Ubuntu_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-ubuntu-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yoy0z OS | John Han's Blog",
  description: "John Han's blog, reimagined as an Ubuntu-style desktop.",
};

export const viewport: Viewport = { themeColor: "#000000", width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

async function getPosts(): Promise<BlogPost[]> {
  try {
    const file = await fs.readFile(path.join(process.cwd(), "public", "posts.json"), "utf-8");
    const posts = JSON.parse(file) as Array<Omit<BlogPost, "thumbnail"> & { thumbnail?: string; image?: string }>;
    return posts.map(({ image, ...post }) => ({
      ...post,
      thumbnail: post.thumbnail || image || DEFAULT_BLOG_THUMBNAIL,
    }));
  } catch {
    return [];
  }
}

export default async function OsPage() {
  const posts = await getPosts();
  return (
    <main className={`${ubuntu.variable} ${ubuntuMono.variable}`}>
      <OsRoot posts={posts} />
    </main>
  );
}
