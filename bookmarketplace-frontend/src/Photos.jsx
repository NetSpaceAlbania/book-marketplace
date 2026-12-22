import React, { useEffect, useRef, useState } from "react";
import { ArrowUpToLine, Trash2, ImagePlus } from "lucide-react";

export function initialPhotos(book) {
  return [book.foto_main, book.foto_1, book.foto_2, book.foto_3, book.foto_4]
    .map((url, slot) => ({ url, slot }))
    .filter((item) => item.url);
}
function Preview({ item }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!item.file) return;
    const url = URL.createObjectURL(item.file);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [item]);
  return <img ref={ref} src={item.url} width="60" height="72" alt="" />;
}
export function Photos({ photos, setPhotos }) {
  const [error, setError] = useState("");
  const input = useRef(null);
  const list = useRef(null);
  function add(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    if (!files.length) return;
    if (
      files.length + photos.length > 5 ||
      files.some(
        (file) =>
          !file.size ||
          file.size > 5242880 ||
          !["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
    ) {
      setError(
        "Zgjidh deri në 5 foto JPG, PNG ose WebP, maksimumi 5 MB secila.",
      );
      return;
    }
    setError("");
    setPhotos([
      ...photos,
      ...files.map((file) => ({ file, id: crypto.randomUUID() })),
    ]);
  }
  function change(item, keep) {
    const rest = photos.filter((p) => p !== item);
    setError("");
    setPhotos(keep ? [item, ...rest] : rest);
    requestAnimationFrame(() => {
      const index = keep ? 0 : Math.min(photos.indexOf(item), rest.length - 1);
      (
        list.current?.children[index]?.querySelector(".danger") || input.current
      )?.focus();
    });
  }
  return (
    <div className="uploads">
      <label>
        Fotot (opsionale)
        <span className="file-picker">
          <ImagePlus size={20} />{" "}
          {photos.length === 5 ? "5 foto të zgjedhura" : "Shto foto"}
          <input
            ref={input}
            type="file"
            multiple
            onChange={add}
            disabled={photos.length === 5}
            aria-describedby="limits"
            accept="image/png,image/jpeg,image/webp"
          />
        </span>
      </label>
      <small id="limits">
        Deri në 5 foto JPG, PNG ose WebP nga 5 MB. Fotoja e parë shfaqet në
        katalog.
      </small>
      {error && <p role="alert">{error}</p>}
      <output className="sr-only">
        {photos.length} foto. {photos[0]?.file?.name}
      </output>
      <ol ref={list}>
        {photos.map((item, i) => (
          <li key={item.id ?? item.slot}>
            <Preview item={item} />
            <div>
              <b>{i ? "Foto " + (i + 1) : "Kopertina"}</b>
              {item.file && <small>{item.file.name}</small>}
            </div>
            {i > 0 && (
              <button
                type="button"
                className="plain"
                aria-label={"Vendos foton " + (i + 1) + " si kopertinë"}
                title="Vendos si kopertinë"
                onClick={() => change(item, true)}
              >
                <ArrowUpToLine size={19} />
              </button>
            )}
            <button
              type="button"
              className="plain danger"
              aria-label={"Hiq foton " + (i + 1)}
              title="Hiq foton"
              onClick={() => change(item, false)}
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
