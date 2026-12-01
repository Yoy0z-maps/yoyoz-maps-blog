import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { GUESTBOOK_BUCKET } from "../src/lib/guestbook/schema";
config({ path: ".env.local" });
config();
async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SECRET_KEY가 필요합니다.");
  const client = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await client.storage.listBuckets();
  if (error) throw error;
  const options = { public: false, fileSizeLimit: 256000, allowedMimeTypes: ["application/json", "image/webp"] };
  if (!data.some(bucket => bucket.name === GUESTBOOK_BUCKET)) {
    const { error } = await client.storage.createBucket(GUESTBOOK_BUCKET, options);
    if (error) throw error;
  }
  else {
    const { error } = await client.storage.updateBucket(GUESTBOOK_BUCKET, options);
    if (error) throw error;
  }
  console.log("방명록 비공개 서버 저장소 준비 완료");
}
main().catch(() => { console.error("방명록 저장소 설정 실패: 서버 환경변수와 Supabase 연결을 확인하세요."); process.exitCode = 1; });
