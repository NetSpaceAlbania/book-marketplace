import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { hash, matches, upgradeLegacy } from "../src/db/password.js";
const temp = await mkdtemp(join(tmpdir(), "book-api-"));
process.env.LISTINGS_FILE = join(temp, "test.json");
const { changeListings, readListings } = await import("../src/lib/fs-tools.js");
const { default: app } = await import("../src/app.js");

test("password storage round trip", async () => {
  const encoded = await hash("Books-test-12345");
  assert.ok(await matches("Books-test-12345", encoded));
  assert.equal(await matches("wrong password", encoded), false);
});
test("catalog responses and downloads", async () => {
  const [book] = await readListings();
  await request(app)
    .get("/listings/" + book.id)
    .expect(200);
  await request(app).get("/listings/missing").expect(404);
  const result = await request(app)
    .get("/listings/s/" + encodeURIComponent(book.title))
    .expect(200);
  assert.ok(result.body.length > 0);
  const csv = await request(app).get("/listings/download/csv").expect(200);
  assert.ok(csv.text.startsWith("id,title,description,price"));
});

test("concurrent changes retain both records", async () => {
  const before = await readListings();
  await Promise.all(
    ["a", "b"].map((id) => changeListings((items) => items.push({ id }))),
  );
  const after = await readListings();
  assert.equal(after.length, before.length + 2);
  assert.deepEqual(after.slice(-2), [{ id: "a" }, { id: "b" }]);
  await rm(process.env.LISTINGS_FILE);
  await rm(temp, { recursive: true });
});

test("legacy logins transition to one-way hashes", async () => {
  const { AES } = await import("crypto-es");
  process.env.LEGACY_PASSWORD_KEY = "test-key";
  const password = "Local-Test!24597";
  let saved;
  const user = {
    password: AES.encrypt(password, process.env.LEGACY_PASSWORD_KEY).toString(),
    updateOne(update) {
      saved = update.$set.password;
      return { where: () => ({ modifiedCount: 1 }) };
    },
  };
  assert.ok(await upgradeLegacy(user, password));
  assert.ok(await matches(password, saved));
  delete process.env.LEGACY_PASSWORD_KEY;
});
