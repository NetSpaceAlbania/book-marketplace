const normalize = (value) =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export function filterBooks(books, filters) {
  const { q = "", city, university, year, min, max, sort } = filters;
  const query = normalize(q.trim());
  const matches = books.filter(
    (book) =>
      (!query ||
        normalize(book.titulli).includes(query) ||
        normalize(book.author || "").includes(query)) &&
      (!city || book.city === city) &&
      (!university || book.university === university) &&
      (!year || book.year === Number(year)) &&
      (!min || book.cmimi >= Number(min)) &&
      (!max || book.cmimi <= Number(max)),
  );
  if (sort === "asc" || sort === "desc")
    matches.sort((a, b) => (a.cmimi - b.cmimi) * (sort === "asc" ? 1 : -1));
  return matches;
}
