import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Plus, UserRound, LogOut, Heart } from "lucide-react";
import { page, request } from "./api";
import { Catalog, Detail, MyListings } from "./Catalog";
const Account = React.lazy(() =>
  import("./Forms").then((m) => ({ default: m.Account })),
);
const Editor = React.lazy(() =>
  import("./Forms").then((m) => ({ default: m.Editor })),
);
import "./index.css";
import { SavedProvider } from "./Saved";

function Header() {
  const [error, setError] = useState("");
  async function signout() {
    try {
      await request("/api/session/", undefined, "DELETE");
      location.assign("/");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <header>
      <div className="wrap row">
        <a className="brand" href="/">
          <img src="/static/mark.svg" width="36" height="36" alt="" />
          BMPlace
        </a>
        <nav aria-label="Kryesore">
          <a
            href="/?saved=1"
            className="saved-link"
            aria-current={
              new URLSearchParams(location.search).get("saved") === "1"
                ? "page"
                : undefined
            }
            aria-label="Të ruajturat"
            title="Të ruajturat"
          >
            <Heart size={21} />
            <span>Të ruajturat</span>
          </a>
          <a
            aria-label={page.member ? "Njoftimet e mia" : "Hyr"}
            className="account-link"
            href={page.member ? "/mylistings" : "/signin"}
          >
            <UserRound size={19} />
            <span>{page.member ? "Njoftimet e mia" : "Hyr"}</span>
          </a>
          <a className="button" href="/createlistings">
            <Plus size={18} />
            Shit një libër
          </a>
          {page.member && (
            <button className="plain" onClick={signout} aria-label="Dil">
              <LogOut size={19} />
            </button>
          )}
        </nav>
      </div>
      {error && <p role="alert">{error}</p>}
    </header>
  );
}
function Content() {
  switch (page.screen) {
    case "home":
      return <Catalog />;
    case "detail":
      return <Detail />;
    case "missing":
      return (
        <section className="panel">
          <strong>404</strong>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
          <a href="/">Kthehu te librat</a>
        </section>
      );
    case "mylistings":
      return page.member ? (
        <MyListings />
      ) : (
        <Account screen="signin" required />
      );
    case "createlistings":
    case "edit":
      return page.member ? <Editor /> : <Account screen="signin" required />;
    default:
      return <Account screen={page.screen} />;
  }
}

createRoot(document.getElementById("root")).render(
  <>
    <a className="skip" href="#main">
      Kalo te përmbajtja
    </a>
    <SavedProvider>
      <Header />
      <main className="wrap" id="main">
        <React.Suspense fallback={<output>Duke ngarkuar…</output>}>
          <Content />
        </React.Suspense>
      </main>
      <footer className="wrap row">
        <span>© {new Date().getFullYear()} BMPlace</span>
        <a href="/">Tregu i librave</a>
      </footer>
    </SavedProvider>
  </>,
);
