import { useState, useEffect } from "react";
import { page } from "./api";
import { filterBooks } from "./filter";

// Small catalogs already fit in the document. Only larger catalogs need network requests.
export function useCatalog(filters, saved) {
  const favorites = filters.saved === "1";
  const params = new URLSearchParams();
  for (const key of ["q", "city", "year", "university", "min", "max", "sort"]) {
    if (filters[key]) params.set(key, filters[key]);
  }
  if (favorites) params.set("ids", saved.join(","));
  const query = params.toString();
  const [cursor, setCursor] = useState(null);
  const offset = cursor?.query === query ? cursor.offset : 0;
  const [result, setResult] = useState({
    query: "",
    books: page.books,
    total: page.total,
    offset: 0,
  });
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const remote = Boolean(page.choices);
  const invalidPrice = Boolean(
    filters.min && filters.max && Number(filters.min) > Number(filters.max),
  );
  const empty = invalidPrice || (favorites && !saved.length);
  const pending =
    remote && !empty && (result.query !== query || result.offset !== offset);
  useEffect(() => {
    if (!pending) return;
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const response = await fetch(
            "/api/catalog/?offset=" + offset + (query ? "&" + query : ""),
            { signal: controller.signal },
          );
          if (!response.ok) throw Error();
          const data = await response.json();
          if (!controller.signal.aborted) {
            setError(false);
            setResult((previous) => ({
              query,
              offset,
              total: data.total,
              books:
                offset === 0 ? data.books : [...previous.books, ...data.books],
            }));
          }
        } catch {
          if (!controller.signal.aborted) setError(true);
        }
      },
      offset ? 0 : 200,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [pending, query, offset, retry]);
  const books = empty
    ? []
    : remote
      ? result.query === query
        ? result.books
        : []
      : filterBooks(
          favorites
            ? page.books.filter((book) => saved.includes(book.id))
            : page.books,
          filters,
        );
  return {
    books,
    invalidPrice,
    total: empty ? 0 : remote ? result.total : books.length,
    pending,
    error: error && pending,
    reset() {
      setCursor(null);
      setError(false);
    },
    load() {
      setCursor({ query, offset: books.length });
    },
    retry() {
      setError(false);
      setRetry((n) => n + 1);
    },
  };
}
