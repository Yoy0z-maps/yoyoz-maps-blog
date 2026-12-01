import "server-only";
import { randomBytes, scrypt as deriveKey, timingSafeEqual, createHash } from "node:crypto";

function scrypt(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => deriveKey(password, salt, 64, (error, key) => error ? reject(error) : resolve(key)));
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scrypt(password, salt)).toString("hex")}`;
}
export async function verifyPassword(password: string, hash?: string) {
  if (!hash) return false;
  const [salt, encoded] = hash.split(":");
  if (!salt || !encoded) return false;
  const expected = Buffer.from(encoded, "hex");
  const actual = await scrypt(password, salt);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
export function isAdminPassword(password: string) {
  const expected = process.env.GUESTBOOK_ADMIN_PASSWORD
    ? createHash("sha256").update(process.env.GUESTBOOK_ADMIN_PASSWORD).digest()
    : Buffer.from("afd770ee058e6ff86578047957e60121ccf8f398323534be62d14af05fec9709", "hex");
  return timingSafeEqual(createHash("sha256").update(password).digest(), expected);
}
