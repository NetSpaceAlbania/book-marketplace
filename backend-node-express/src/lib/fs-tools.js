import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const seed = new URL("../data/json/listings.json", import.meta.url);
const filename =
  process.env.LISTINGS_FILE ||
  fileURLToPath(new URL("../../var/listings.json", import.meta.url));
export async function readListings() {
  try {
    return JSON.parse(await readFile(filename, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return JSON.parse(await readFile(seed, "utf8"));
  }
}

// One writer per process. Readers see either the previous or the complete new file.
let queue = Promise.resolve();
export function changeListings(change) {
  const task = queue.then(async () => {
    const listings = await readListings();
    const result = change(listings);
    if (result) {
      await mkdir(dirname(filename), { recursive: true });
      const temp = filename + "." + randomUUID() + ".tmp";
      await writeFile(temp, JSON.stringify(listings, null, 2), { mode: 0o600 });
      await rename(temp, filename);
    }
    return result;
  });
  queue = task.catch(() => {});
  return task;
}
