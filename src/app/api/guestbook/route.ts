import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { entryInput, entrySchema, storedEntrySchema, mutationInput, editInput, GUESTBOOK_BUCKET } from "@/lib/guestbook/schema";

import { hashPassword, verifyPassword, isAdminPassword } from "@/lib/guestbook/password";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PAGE_SIZE = 20;
const unavailable = () => NextResponse.json({ error: "unavailable" }, { status: 503 });

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("offset") ?? "0";
  if (!/^\d{1,7}$/.test(raw)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const bucket = createAdminClient().storage.from(GUESTBOOK_BUCKET);
    const { data, error } = await bucket.list("entries", {
      limit: PAGE_SIZE + 1, offset: Number(raw), sortBy: { column: "created_at", order: "desc" },
    });
    if (error) return unavailable();
    const entries = await Promise.all(data.slice(0, PAGE_SIZE).map(async (file) => {
      const { data, error } = await bucket.download(`entries/${file.name}`);
      if (error) throw error;
      return entrySchema.parse(JSON.parse(await data.text()));
    }));
    return NextResponse.json({ entries, hasMore: data.length > PAGE_SIZE }, { headers: { "Cache-Control": "no-store" } });
  } catch { return unavailable(); }
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  let input;
  try {
    const body = await req.text();
    if (body.length > 8000) return NextResponse.json({ error: "invalid" }, { status: 413 });
    input = entryInput.safeParse(JSON.parse(body));
  } catch { return NextResponse.json({ error: "invalid" }, { status: 400 }); }
  if (!input.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const bucket = createAdminClient().storage.from(GUESTBOOK_BUCKET);
    const { password, ...fields } = input.data;
    const entry = { ...fields, createdAt: new Date().toISOString(), passwordHash: await hashPassword(password) };
    const path = `entries/${entry.id}.json`;
    const { error } = await bucket.upload(path, JSON.stringify(entry), { contentType: "application/json", upsert: false });
    if (error) {
      // A retry after a lost response must not create a second entry.
      const { data } = await bucket.download(path);
      if (data) {
        const previous = storedEntrySchema.parse(JSON.parse(await data.text()));
        if (previous.name === entry.name && previous.message === entry.message && await verifyPassword(password, previous.passwordHash)) return NextResponse.json({ entry: entrySchema.parse(previous) });
      }
      return unavailable();
    }
    return NextResponse.json({ entry: entrySchema.parse(entry) }, { status: 201 });
  } catch { return unavailable(); }
}

async function mutate(req: NextRequest, editing: boolean) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  let input;
  try {
    const body = await req.text();
    if (body.length > 8000) return NextResponse.json({ error: "invalid" }, { status: 413 });
    input = (editing ? editInput : mutationInput).safeParse(JSON.parse(body));
  } catch { return NextResponse.json({ error: "invalid" }, { status: 400 }); }
  if (!input.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const bucket = createAdminClient().storage.from(GUESTBOOK_BUCKET);
    const path = `entries/${input.data.id}.json`;
    const { data, error } = await bucket.download(path);
    if (error || !data) return unavailable();
    const entry = storedEntrySchema.parse(JSON.parse(await data.text()));
    const owner = await verifyPassword(input.data.password, entry.passwordHash);
    if (!owner && (editing || !isAdminPassword(input.data.password))) {
      return NextResponse.json({ error: "password" }, { status: 403 });
    }
    if (editing) {
      const updated = { ...entry, message: editInput.parse(input.data).message };
      const { error } = await bucket.update(path, JSON.stringify(updated), { contentType: "application/json" });
      if (error) return unavailable();
      return NextResponse.json({ entry: entrySchema.parse(updated) });
    }
    const { error: removeError } = await bucket.remove([path]);
    if (removeError) return unavailable();
    return NextResponse.json({ deleted: true });
  } catch { return unavailable(); }
}
export const PATCH = (req: NextRequest) => mutate(req, true);
export const DELETE = (req: NextRequest) => mutate(req, false);
