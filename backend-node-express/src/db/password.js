import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
export async function hash(password) {
  const salt = randomBytes(16).toString("hex");
  const result = await derive(password, salt, 64, options);
  return "scrypt$" + salt + "$" + result.toString("hex");
}
export async function matches(password, encoded) {
  const [, salt, digest] =
    encoded?.match(/^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/) ?? [];
  const key = await derive(password, salt || "missing", 64, options);
  return Boolean(digest) && timingSafeEqual(key, Buffer.from(digest, "hex"));
}
export function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 12 &&
    password.length <= 256
  );
}
