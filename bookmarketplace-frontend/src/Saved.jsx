import React, { createContext, useContext, useState } from "react";
import { Heart } from "lucide-react";
const Saved = createContext();
const key = "bmplace.saved";
function read() {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(ids)) return ids.filter(Number.isSafeInteger);
  } catch {
    /* Storage may be disabled in private browsing. */
  }
  return [];
}
export function SavedProvider({ children }) {
  const [ids, setIds] = useState(read);
  const [error, setError] = useState(false);
  function toggle(id) {
    const next = ids.includes(id) ? ids.filter((i) => i !== id) : [id, ...ids];
    if (next.length > 250) {
      setError("Mund të ruash deri në 250 libra në këtë pajisje.");
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setIds(next);
      setError(false);
    } catch {
      setError("Shfletuesi nuk lejon ruajtjen në këtë pajisje.");
    }
  }
  return (
    <Saved.Provider value={{ ids, toggle }}>
      {error && (
        <p role="alert" className="wrap">
          {error}
        </p>
      )}
      {children}
    </Saved.Provider>
  );
}
export const useSaved = () => useContext(Saved).ids;
export function SaveButton({ book }) {
  const { ids, toggle } = useContext(Saved);
  const saved = ids.includes(book.id);
  const title = "Ruaj " + book.titulli;
  return (
    <button
      type="button"
      className="favorite"
      aria-pressed={saved}
      title={saved ? "Hiq nga të ruajturat" : title}
      aria-label={title}
      onClick={() => toggle(book.id)}
    >
      <Heart size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
