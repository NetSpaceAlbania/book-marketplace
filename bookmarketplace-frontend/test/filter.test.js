import { test } from "node:test";
import assert from "node:assert/strict";
import { filterBooks } from "../src/filter.js";
test("Albanian search, filters and numeric sort preserve source order", () => {
  const books = [
    { titulli: "Libër", author: "Çajupi", city: "Fier", cmimi: 500, year: 1 },
    { titulli: "Libreza", city: "Tiranë", cmimi: 95, year: 3 },
  ];
  assert.deepEqual(
    filterBooks(books, { q: "LIBER", city: "Fier", min: "500", year: "1" }),
    [books[0]],
  );
  assert.deepEqual(filterBooks(books, { max: "99" }), [books[1]]);
  assert.deepEqual(filterBooks(books, { sort: "asc" }), [books[1], books[0]]);
  assert.deepEqual(filterBooks(books, { q: "cajupi" }), [books[0]]);
  assert.equal(books[0].cmimi, 500);
});
