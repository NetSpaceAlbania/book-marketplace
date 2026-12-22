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

// Transitional support only. Never write another reversible password.
export async function upgradeLegacy(user, password) {
  const key = process.env.LEGACY_PASSWORD_KEY;
  if (!user?.password?.startsWith("U2FsdGVkX1") || !key || !password)
    return false;
  const { AES, Utf8 } = await import("crypto-es");
  let previous;
  try {
    previous = Buffer.from(AES.decrypt(user.password, key).toString(Utf8));
  } catch {
    return false;
  }
  const supplied = Buffer.from(password);
  if (
    !previous.length ||
    previous.length !== supplied.length ||
    !timingSafeEqual(previous, supplied)
  )
    return false;
  const encoded = await hash(password);
  const result = await user
    .updateOne({ $set: { password: encoded } })
    .where({ password: user.password });
  return result.modifiedCount === 1;
}
