import assert from "node:assert/strict";
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { GUESTBOOK_BUCKET } from "../src/lib/guestbook/schema";
config({ path: ".env.local" }); config();
const base = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const id = crypto.randomUUID();
const payload = { id, name: "Guestbook test", message: "Temporary persistence check", password: "test-owner-secret" };
const post = (body: unknown) => fetch(`${base}/api/guestbook`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
async function main() {
  const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  try {
    assert.equal((await post({ ...payload, name: " " })).status, 400);
    assert.equal((await post({ ...payload, message: "x".repeat(1001) })).status, 400);
    assert.equal((await fetch(`${base}/api/guestbook?offset=-1`)).status, 400);
    assert.equal((await post(payload)).status, 201);
    assert.equal((await post(payload)).status, 200);
    const result = await (await fetch(`${base}/api/guestbook`)).json();
    assert.equal(result.entries.filter((entry: { id: string }) => entry.id === id).length, 1);
    const { data, error } = await client.storage.from(GUESTBOOK_BUCKET).download(`entries/${id}.json`);
    assert.equal(error, null);
    assert.equal(JSON.parse(await data!.text()).message, payload.message);
    const stored = JSON.parse(await data!.text());
    assert.ok(stored.passwordHash);
    assert.equal(stored.password, undefined);
    assert.equal(result.entries.find((entry: { id: string }) => entry.id === id).passwordHash, undefined);
    const mutate = (method: string, password: string) => fetch(`${base}/api/guestbook`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, password, message: "Edited message" }) });
    assert.equal((await mutate("PATCH", "wrong-password")).status, 403);
    const admin = process.env.GUESTBOOK_ADMIN_PASSWORD ?? "20000923";
    assert.equal((await mutate("PATCH", admin)).status, 403);
    assert.equal((await mutate("DELETE", "wrong-password")).status, 403);
    const edited = await mutate("PATCH", payload.password);
    assert.equal(edited.status, 200);
    const editedBody = await edited.json();
    assert.equal(editedBody.entry.message, "Edited message");
    assert.equal(editedBody.entry.passwordHash, undefined);
    assert.equal((await mutate("DELETE", payload.password)).status, 200);
    assert.equal((await post(payload)).status, 201);
    assert.equal((await mutate("DELETE", admin)).status, 200);
    // Legacy entries have no author password: admin may delete, never edit.
    const legacy = { id, name: payload.name, message: payload.message, createdAt: new Date().toISOString() };
    const uploaded = await client.storage.from(GUESTBOOK_BUCKET).upload(`entries/${id}.json`, JSON.stringify(legacy), { contentType: "application/json" });
    assert.equal(uploaded.error, null);
    assert.equal((await mutate("PATCH", admin)).status, 403);
    assert.equal((await mutate("DELETE", admin)).status, 200);
    console.log("PASS: validation, persistence, password hashing/privacy, owner edit/delete, admin delete-only, legacy entries");
  } finally {
    const { error } = await client.storage.from(GUESTBOOK_BUCKET).remove([`entries/${id}.json`]);
    if (error) throw new Error("Test entry cleanup failed");
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
