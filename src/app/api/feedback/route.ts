import { NextResponse } from "next/server";
import { apps } from "@/constant/apps";
import {
  FEEDBACK_SCREENSHOT_BYTES,
  FEEDBACK_SCREENSHOT_MAX,
  FEEDBACK_SCREENSHOT_TYPES,
} from "@/constant/feedback";
import { feedbackEmbed, feedbackSchema } from "@/lib/feedback/discord";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
// Best-effort throttle per warm instance; keeps a single visitor from flooding the channel.
const recent = new Map<string, number[]>();

function throttled(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...hits, now]);
  if (recent.size > 1000) recent.delete(recent.keys().next().value!);
  return false;
}

function parsePayload(value: FormDataEntryValue | null | undefined) {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (
    request.headers.get("origin") &&
    request.headers.get("origin") !== new URL(request.url).origin
  ) {
    return NextResponse.json(
      { error: "허용되지 않은 요청입니다." },
      { status: 403 },
    );
  }
  const form = await request.formData().catch(() => null);
  const input = feedbackSchema.safeParse(parsePayload(form?.get("payload")));
  const entries = form?.getAll("screenshots") ?? [];
  const screenshots = entries.filter(
    (entry): entry is File => typeof entry !== "string",
  );
  if (
    !input.success ||
    screenshots.length !== entries.length ||
    screenshots.length > FEEDBACK_SCREENSHOT_MAX ||
    screenshots.some((file) => !FEEDBACK_SCREENSHOT_TYPES.includes(file.type))
  ) {
    return NextResponse.json(
      { error: "입력한 내용을 다시 확인해주세요." },
      { status: 400 },
    );
  }
  if (screenshots.some((file) => file.size > FEEDBACK_SCREENSHOT_BYTES)) {
    return NextResponse.json(
      { error: "이미지 용량이 너무 큽니다." },
      { status: 413 },
    );
  }
  const app = apps.find((item) => item.slug === input.data.app);
  if (!app)
    return NextResponse.json(
      { error: "알 수 없는 앱입니다." },
      { status: 404 },
    );
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (throttled(ip)) {
    return NextResponse.json(
      { error: "잠시 후 다시 보내주세요." },
      { status: 429 },
    );
  }
  const webhook = process.env.DISCORD_FEEDBACK_WEBHOOK_URL;
  if (!webhook)
    return NextResponse.json(
      { error: "피드백 전송이 설정되지 않았습니다." },
      { status: 503 },
    );
  // Discord resolves attachment://name in the embed against these filenames.
  const filenames = screenshots.map(
    (file, index) =>
      `screenshot-${index + 1}.${file.type.split("/")[1].replace("jpeg", "jpg")}`,
  );
  const body = new FormData();
  body.append(
    "payload_json",
    JSON.stringify(
      feedbackEmbed(
        app,
        input.data,
        request.headers.get("user-agent") ?? "",
        filenames,
      ),
    ),
  );
  screenshots.forEach((file, index) =>
    body.append(`files[${index}]`, file, filenames[index]),
  );
  try {
    const response = await fetch(webhook, { method: "POST", body });
    if (!response.ok)
      throw new Error(`Discord ${response.status}: ${await response.text()}`);
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[feedback]", error);
    return NextResponse.json(
      { error: "전송에 실패했어요. 잠시 후 다시 시도해주세요." },
      { status: 502 },
    );
  }
}
