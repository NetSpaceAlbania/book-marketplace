import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  ArrowLeft,
  Phone,
  ArrowUpDown,
  ChevronDown,
  X,
} from "lucide-react";
import Artwork from "./Artwork";
import { useSaved, SaveButton } from "./Saved";
import { page, request } from "./api";
import { useCatalog } from "./useCatalog";
const price = (book) => book.cmimi.toLocaleString("sq-AL") + " lekë";
function Cover({ book, photo, lazy }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className={"cover tone" + (book.id % 4)}>
      {photo && !broken ? (
        <img
          loading={lazy ? "lazy" : "eager"}
          src={photo}
          onError={() => setBroken(true)}
          alt={book.titulli}
          width="320"
          height="400"
        />
      ) : (
        <Artwork book={book} />
      )}
    </div>
  );
}
function Grid({ books, manage = false }) {
  return (
    <div className="grid">
      {books.map((book, index) => (
        <article key={book.id}>
          <SaveButton book={book} />
          <a className="card" href={"/detailedlisting/" + book.id}>
            <Cover lazy={index >= 4} photo={book.photo} book={book} />
            <h3>{book.titulli}</h3>
            <strong>{price(book)}</strong>
            {book.city && (
              <small>
                <MapPin size={15} />
                {book.city}
              </small>
            )}
          </a>
          {manage && <Manage book={book} />}
        </article>
      ))}
    </div>
  );
}
function Manage({ book }) {
  const [error, setError] = useState("");
  async function remove() {
    if (!window.confirm("Ta fshish njoftimin “" + book.titulli + "”?")) return;
    try {
      await request("/api/book-delete/" + book.id + "/", undefined, "DELETE");
      location.reload();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <div className="actions">
      <a href={"/createlistings/" + book.id}>Ndrysho</a>
      <button className="plain danger" onClick={remove}>
        Fshij
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function MyListings() {
  return (
    <>
      <h1>{page.title}</h1>
      <h2>
        {page.books.length
          ? "Librat e publikuar"
          : "Ende nuk ke publikuar libra."}
      </h2>
      {!page.books.length && (
        <a href="/createlistings">Krijo njoftimin e parë</a>
      )}
      <Grid books={page.books} manage />
    </>
  );
}
export function Catalog() {
  const [filters, setFilters] = useState(
    Object.fromEntries(new URLSearchParams(location.search)),
  );

  const [open, setOpen] = useState(
    ["city", "university", "year", "min", "max"].some((key) => filters[key]),
  );
  const saved = useSaved();
  const favorites = filters.saved === "1";
  const { books, total, pending, error, load, retry, reset } = useCatalog(
    filters,
    saved,
  );
  const active = ["city", "university", "year", "min", "max"].filter(
    (key) => filters[key],
  );
  const clearLink = favorites ? "/?saved=1" : "/";
  function update(event) {
    const { name, value } = event.target;
    const next = { ...filters, [name]: value };
    if (!value) delete next[name];
    setFilters(next);
    reset();
    history.replaceState(
      null,
      "",
      "/" + (Object.keys(next).length ? "?" + new URLSearchParams(next) : ""),
    );
  }
  function field(name) {
    return { name, value: filters[name] || "", onChange: update };
  }
  function choices(key, label) {
    const values = page.choices
      ? page.choices[key].filter(Boolean)
      : [...new Set(page.books.map((b) => b[key]).filter(Boolean))].sort();
    return (
      <label>
        {label}
        <select {...field(key)}>
          <option value="">Të gjitha</option>
          {values.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <section className="hero">
        <div>
          <h1>
            {favorites ? (
              "Të ruajturat"
            ) : (
              <>
                Gjej librin e <em>radhës.</em>
              </>
            )}
          </h1>
          <p>
            {favorites
              ? "Librat që ke ruajtur në këtë pajisje."
              : "Bli dhe shit libra të përdorur në të gjithë Shqipërinë."}
          </p>
          <search className="search">
            <Search aria-hidden="true" />
            <input
              type="search"
              placeholder="Kërko një libër sipas titullit…"
              maxLength={100}
              aria-label="Kërko sipas titullit"
              {...field("q")}
            />
            {filters.q && (
              <button
                className="plain"
                onClick={() => update({ target: { name: "q", value: "" } })}
                aria-label="Pastro kërkimin"
              >
                <X size={18} />
              </button>
            )}
          </search>
        </div>
        <img
          width="550"
          height="330"
          alt=""
          src="/static/shelf.svg"
          fetchPriority="high"
        />
      </section>
      {favorites && (
        <a className="back" href="/">
          <ArrowLeft size={18} />
          Të gjithë librat
        </a>
      )}
      <div className="row tools">
        <h2 aria-live="polite">
          {filters.q || active.length
            ? "Rezultatet"
            : favorites
              ? "Librat e ruajtur"
              : "Librat në shitje"}{" "}
          <span>{pending && !error ? "…" : total}</span>
        </h2>
        <div className="row">
          <button
            className="outline"
            aria-label="Filtrat"
            title="Filtrat"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
          >
            <SlidersHorizontal size={17} />
            Filtrat {active.length || ""}
          </button>
          <div className="sort">
            <ArrowUpDown size={17} />
            <select aria-label="Rendit librat" {...field("sort")}>
              <option value="">Më të rinjtë</option>
              <option value="asc">Më të lirët</option>
              <option value="desc">Më të shtrenjtët</option>
            </select>
            <ChevronDown size={16} />
          </div>
        </div>
      </div>
      {open && (
        <div className="filters">
          {choices("city", "Qyteti")}
          {choices("university", "Universiteti")}
          {choices("year", "Viti")}
          <label>
            Min. lekë
            <input type="number" min="0" {...field("min")} />
          </label>
          <label>
            Maks. lekë
            <input type="number" min="0" {...field("max")} />
          </label>
          <a href={clearLink}>Pastro filtrat</a>
        </div>
      )}
      {error && (
        <p role="alert">
          Kërkimi dështoi. <button onClick={retry}>Provo përsëri</button>
        </p>
      )}
      {pending && !error && !books.length ? (
        <output>Duke kërkuar…</output>
      ) : books.length ? (
        <Grid books={books} />
      ) : (
        <section className="empty">
          <h3>
            {favorites && !saved.length
              ? "Nuk ke ruajtur ende asnjë libër."
              : page.books.length
                ? "Nuk u gjet asnjë libër."
                : "Ende nuk ka njoftime."}
          </h3>
          {favorites && !saved.length ? (
            <a href="/">Shfleto librat</a>
          ) : page.books.length ? (
            <a href={clearLink}>Pastro kërkimin</a>
          ) : (
            <a href="/createlistings">Publiko librin e parë</a>
          )}
        </section>
      )}
      {books.length > 0 && books.length < total && (
        <button className="more" disabled={pending} onClick={load}>
          Shfaq më shumë
        </button>
      )}
    </>
  );
}
export function Detail() {
  const book = page.book;
  const photos = [
    book.foto_main,
    book.foto_1,
    book.foto_2,
    book.foto_3,
    book.foto_4,
  ].filter(Boolean);
  const [photo, setPhoto] = useState(photos[0]);
  const number = book.phone.replace(/[^0-9+]/g, "");
  return (
    <>
      <a className="back" href="/">
        <ArrowLeft size={18} />
        Të gjithë librat
      </a>
      <div className="detail">
        <div>
          <Cover book={book} photo={photo} key={photo} />
          {photos.length > 1 && (
            <div className="actions">
              {photos.map((src, i) => (
                <button
                  key={src}
                  className="outline"
                  aria-pressed={src === photo}
                  onClick={() => setPhoto(src)}
                >
                  Foto {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="row">
            <h1>{book.titulli}</h1>
            <SaveButton book={book} />
          </div>
          <strong>{price(book)}</strong>
          <p>
            {[
              book.city,
              book.university,
              book.year && "Viti " + book.year,
              new Date(book.data).toLocaleDateString("sq-AL"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="copy">{book.description}</p>
          {number && (
            <a className="button" href={"tel:" + number}>
              <Phone size={18} />
              {book.phone}
            </a>
          )}
          <div className="actions">
            {number && book.whatsapp && (
              <a href={"https://wa.me/" + number.replace("+", "")}>WhatsApp</a>
            )}
            {number && book.viber && (
              <a href={"viber://chat?number=" + encodeURIComponent(number)}>
                Viber
              </a>
            )}
            {book.instagram && (
              <a href={"https://www.instagram.com/" + book.instagram + "/"}>
                Instagram
              </a>
            )}
          </div>
        </div>
      </div>
      {page.books.length > 0 && (
        <>
          <h2>Libra të tjerë</h2>
          <Grid books={page.books} />
        </>
      )}
    </>
  );
}
