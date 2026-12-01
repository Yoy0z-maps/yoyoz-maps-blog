import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { entrySchema, GUESTBOOK_BUCKET } from "@/lib/guestbook/schema";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!z.string().uuid().safeParse(params.id).success) return new NextResponse(null, { status: 404 });
  try {
    const bucket = createAdminClient().storage.from(GUESTBOOK_BUCKET);
    const listed = await bucket.list("entries", { search: `${params.id}.json`, limit: 1 }, { cache: "no-store" });
    if (listed.error) return new NextResponse(null, { status: 503 });
    if (!listed.data.some(file => file.name === `${params.id}.json`)) return new NextResponse(null, { status: 404 });
    const { data } = await bucket.download(`entries/${params.id}.json`, {}, { cache: "no-store" });
    if (!data) return new NextResponse(null, { status: 404 });
    const entry = entrySchema.parse(JSON.parse(await data.text()));
    if (!entry.image) return new NextResponse(null, { status: 404 });
    const result = await bucket.download(entry.image.path);
    if (!result.data) return new NextResponse(null, { status: 404 });
    return new NextResponse(result.data, { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=60", "X-Content-Type-Options": "nosniff" } });
  } catch { return new NextResponse(null, { status: 503 }); }
}
