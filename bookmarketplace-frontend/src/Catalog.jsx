import React, { useState, useRef } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  ArrowLeft,
  Phone,
  ArrowUpDown,
  ChevronDown,
  ZoomIn,
  ArrowRight,
  Link2,
  X,
} from "lucide-react";
import Artwork from "./Artwork";
import { useSaved, SaveButton } from "./Saved";
import { page, request } from "./api";
import { useCatalog } from "./useCatalog";
const money = new Intl.NumberFormat("sq-AL");
const price = (book) => money.format(book.cmimi) + " lekë";
function Cover({ book, photo, lazy }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className={"cover tone" + (book.id % 4)}>
      {photo && !broken ? (
        <img
          loading={lazy ? "lazy" : "eager"}
          src={photo}
          onError={() => setBroken(true)}
          alt=""
          decoding="async"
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
            {book.author && <small className="byline">{book.author}</small>}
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
  const search = useRef(null);
  const saved = useSaved();
  const favorites = filters.saved === "1";
  const { books, total, pending, error, load, retry, reset, invalidPrice } =
    useCatalog(filters, saved);
  const active = ["city", "university", "year", "min", "max"].filter(
    (key) => filters[key],
  );
  const clearLink = favorites ? "/?saved=1" : "/";
  function update(event) {
    const { name, value } = event.target;
    const next = { ...filters, [name]: value };
    if (!value) delete next[name];
    apply(next);
  }
  function apply(next) {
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
              ref={search}
              type="search"
              placeholder="Titulli ose autori…"
              maxLength={100}
              aria-label="Kërko sipas titullit ose autorit"
              {...field("q")}
            />
            {filters.q && (
              <button
                className="plain"
                onClick={() => {
                  update({ target: { name: "q", value: "" } });
                  search.current.focus();
                }}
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
            aria-controls={open ? "catalog-filters" : undefined}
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
        <div className="filters" id="catalog-filters">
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
          <button
            className="plain"
            onClick={() =>
              apply(
                Object.fromEntries(
                  Object.entries(filters).filter(([k]) => !active.includes(k)),
                ),
              )
            }
          >
            Pastro filtrat
          </button>
        </div>
      )}
      {active.length > 0 && (
        <div className="chips">
          {active.map((key) => (
            <button
              key={key}
              onClick={() => update({ target: { name: key, value: "" } })}
            >
              <span className="sr-only">Hiq filtrin </span>
              {{ min: "Nga ", max: "Deri në ", year: "Viti " }[key]}
              {filters[key]}
              {["min", "max"].includes(key) ? " lekë" : ""} <X size={16} />
            </button>
          ))}
        </div>
      )}
      {error && (
        <p role="alert">
          Kërkimi dështoi. <button onClick={retry}>Provo përsëri</button>
        </p>
      )}
      {invalidPrice ? (
        <p role="alert">
          Çmimi minimal nuk mund të jetë më i lartë se çmimi maksimal.
        </p>
      ) : error && !books.length ? null : pending && !books.length ? (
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
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const dialog = useRef(null);
  const zoom = useRef(null);
  const [notice, setNotice] = useState("");
  function move(step) {
    setIndex((i) => (i + step + photos.length) % photos.length);
  }
  async function copyLink() {
    const url = location.origin + "/detailedlisting/" + book.id;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Lidhja u kopjua.");
    } catch {
      setNotice(url);
    }
  }
  const number = book.phone.replace(/[^0-9+]/g, "");
  return (
    <>
      <a className="back" href="/">
        <ArrowLeft size={18} />
        Të gjithë librat
      </a>
      <div className="detail">
        <div>
          <div className="gallery">
            <Cover book={book} photo={photo} key={photo} />
            {photo && (
              <button
                ref={zoom}
                className="zoom"
                onClick={() => dialog.current.showModal()}
              >
                <ZoomIn size={18} /> Zmadho
              </button>
            )}
          </div>
          {photo && (
            <dialog
              ref={dialog}
              onClose={() => zoom.current?.focus()}
              aria-label={"Fotot e librit " + book.titulli}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") move(1);
                if (event.key === "ArrowLeft") move(-1);
              }}
            >
              <button
                className="close"
                onClick={() => dialog.current.close()}
                aria-label="Mbyll"
              >
                <X />
              </button>
              <img src={photo} alt={book.titulli + " · Foto " + (index + 1)} />
              {photos.length > 1 && (
                <div className="row">
                  <button
                    aria-label="Fotoja e mëparshme"
                    onClick={() => move(-1)}
                  >
                    <ArrowLeft />
                  </button>
                  <output>
                    {index + 1} / {photos.length}
                  </output>
                  <button aria-label="Fotoja tjetër" onClick={() => move(1)}>
                    <ArrowRight />
                  </button>
                </div>
              )}
            </dialog>
          )}
          {photos.length > 1 && (
            <div className="thumbs">
              {photos.map((src, i) => (
                <button
                  key={src}
                  aria-label={"Foto " + (i + 1)}
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                >
                  <img src={src} alt="" width="52" height="60" loading="lazy" />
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
          {book.author && (
            <a
              className="author"
              href={"/?q=" + encodeURIComponent(book.author)}
            >
              {book.author}
            </a>
          )}
          <strong>{price(book)}</strong>
          <p>
            {[
              book.city,
              book.university,
              book.year && "Viti " + book.year,
              book.data.slice(0, 10).split("-").reverse().join("."),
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
            <button className="outline" onClick={copyLink}>
              <Link2 size={17} />
              Kopjo lidhjen
            </button>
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
          <output className="copied">{notice}</output>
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
