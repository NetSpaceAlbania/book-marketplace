import React, { useState } from "react";
import { initialPhotos, Photos } from "./Photos";
import { page, request } from "./api";

const routes = {
  signin: "/api/session/",
  signup: "/auth/users/",
  resetpassword: "/auth/users/reset_password/",
  confirm: "/auth/users/reset_password_confirm/",
  email: "/auth/users/reset_email_confirm/",
  activate: "/auth/users/activation/",
};
const success = {
  signup: "Kontrollo emailin për të aktivizuar llogarinë.",
  resetpassword:
    "Nëse ekziston një llogari për këtë adresë, do të marrësh një email me udhëzime.",
  confirm: "Fjalëkalimi u ndryshua.",
  email: "Adresa u ndryshua.",
  activate: "Llogaria u aktivizua.",
};

function Form({ submit, action, children }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function handle(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await submit(new FormData(event.currentTarget));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={handle}>
      {children}
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? "Duke dërguar…" : action}
      </button>
    </form>
  );
}

export function Account({ screen, required }) {
  const [done, setDone] = useState(false);
  const signup = screen === "signup",
    login = screen === "signin";
  const password = signup ? "password" : "new_password";
  const title = required ? "Identifikohu" : page.title;
  async function submit(body) {
    if (page.uid) {
      body.set("uid", page.uid);
      body.set("token", page.token);
    }
    if (
      (signup || screen === "confirm") &&
      body.get(password) !== body.get("re_" + password)
    )
      throw Error("Fjalëkalimet nuk përputhen.");
    await request(routes[screen], body);
    if (login) location.replace(required ? location.pathname : "/");
    else setDone(true);
  }
  return (
    <div className="auth">
      <aside aria-hidden="true">
        <img src="/static/shelf.svg" width="550" height="330" alt="" />
      </aside>
      <section className="panel">
        <h1>{title}</h1>
        {["activate", "email", "confirm"].includes(screen) && !page.uid ? (
          <p role="alert">Hap lidhjen e plotë nga emaili për të vazhduar.</p>
        ) : done ? (
          <output>{success[screen]}</output>
        ) : (
          <>
            <p>
              {required ? "Hyr në llogari për të vazhduar." : page.description}
            </p>
            <Form
              submit={submit}
              action={
                screen === "resetpassword"
                  ? "Dërgo lidhjen"
                  : screen === "confirm"
                    ? "Ruaj fjalëkalimin"
                    : title
              }
            >
              {signup && (
                <label>
                  Emri
                  <input
                    name="name"
                    required
                    autoComplete="name"
                    maxLength="255"
                  />
                </label>
              )}
              {(signup ||
                login ||
                screen === "resetpassword" ||
                screen === "email") && (
                <label>
                  Email
                  <input
                    name={screen === "email" ? "new_email" : "email"}
                    type="email"
                    autoComplete="email"
                    required
                  />
                </label>
              )}
              {login && (
                <>
                  <label>
                    Fjalëkalimi
                    <input
                      name="password"
                      type="password"
                      required
                      autoComplete="current-password"
                    />
                  </label>
                  <a href="/resetpassword">Harrove fjalëkalimin?</a>
                </>
              )}
              {(signup || screen === "confirm") && (
                <>
                  <label>
                    Fjalëkalimi (të paktën 8 karaktere)
                    <input
                      name={password}
                      type="password"
                      minLength="8"
                      required
                      autoComplete="new-password"
                    />
                  </label>
                  <label>
                    Përsërit fjalëkalimin
                    <input
                      name={"re_" + password}
                      type="password"
                      minLength="8"
                      required
                      autoComplete="new-password"
                    />
                  </label>
                </>
              )}
            </Form>
          </>
        )}
        <p>
          {login ? (
            <a href="/signup">Krijo një llogari</a>
          ) : (
            <a href="/signin">Hyr në llogari</a>
          )}
        </p>
      </section>
    </div>
  );
}
export function Editor() {
  const book = page.book || {};
  const [photos, setPhotos] = useState(() => initialPhotos(book));
  async function save(body) {
    const order = photos.map((item, i) => {
      if (!item.file) return item.slot;
      body.set(i ? "foto_" + i : "foto_main", item.file);
      return "new";
    });
    body.set("photo_order", order.join(","));
    for (const key of ["whatsapp", "viber"])
      body.set(key, String(body.has(key)));
    const data = await request(
      book.id ? "/api/book-update/" + book.id + "/" : "/api/book-create/",
      body,
    );
    location.replace("/detailedlisting/" + data.id);
  }
  return (
    <section className="panel wide">
      <h1>{page.title}</h1>
      <Form
        submit={save}
        action={book.id ? "Ruaj ndryshimet" : "Publiko njoftimin"}
      >
        <label>
          Titulli
          <input
            name="titulli"
            required
            maxLength="100"
            defaultValue={book.titulli}
          />
        </label>
        <label>
          Autori (opsional)
          <input name="author" maxLength="100" defaultValue={book.author} />
        </label>
        <label>
          Përshkrimi
          <textarea
            name="description"
            rows="4"
            required
            maxLength="1000"
            defaultValue={book.description}
          />
        </label>
        <div className="pair">
          <label>
            Çmimi (lekë)
            <input
              name="cmimi"
              required
              type="number"
              min="0"
              max="10000000"
              defaultValue={book.cmimi}
            />
          </label>
          <label>
            Qyteti
            <input
              name="city"
              required
              maxLength="60"
              defaultValue={book.city}
            />
          </label>
          <label>
            Universiteti (opsional)
            <input
              name="university"
              maxLength="100"
              defaultValue={book.university}
            />
          </label>
          <label>
            Viti (opsional)
            <input
              name="year"
              type="number"
              min="1"
              max="6"
              defaultValue={book.year ?? ""}
            />
          </label>
        </div>
        <Photos photos={photos} setPhotos={setPhotos} />
        <h2>Kontakti</h2>
        <p className="privacy">
          Numri i telefonit dhe profili i Instagramit do të jenë publikë.
        </p>
        <label>
          Telefoni me prefiks
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            minLength="6"
            maxLength="25"
            placeholder="+355…"
            defaultValue={book.phone}
          />
        </label>
        <div className="actions">
          {["whatsapp", "viber"].map((key) => (
            <label key={key}>
              <input name={key} type="checkbox" defaultChecked={book[key]} />
              {key === "whatsapp" ? "WhatsApp" : "Viber"}
            </label>
          ))}
        </div>
        <label>
          Instagram (opsional, pa @)
          <input
            name="instagram"
            maxLength="30"
            defaultValue={book.instagram}
          />
        </label>
      </Form>
    </section>
  );
}
