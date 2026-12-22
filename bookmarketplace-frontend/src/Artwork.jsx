import React from "react";

// Decorative compositions for listings without an uploaded cover.
function Illustration({ styleId }) {
  switch (styleId) {
    case 0:
      return (
        <>
          <circle cx="52" cy="40" r="23" fill="#ffdc85" />
          <path d="M0 71 31 40 60 76 97 35 120 46V120H0" fill="#b44436" />
          <path d="M0 84 42 61 83 83 120 62V120H0" fill="#622f46" />
          <path d="M0 101Q55 75 120 90V120H0" fill="#2d293a" />
        </>
      );
    case 1:
      return (
        <>
          <circle cx="61" cy="67" r="44" fill="#f9c45a" />
          <path d="M0 76Q34 54 75 83T150 76V120H0" fill="#21778b" />
          <path d="M0 92Q42 65 78 95T150 78V120H0" fill="#103654" />
          <path d="M58 32Q59 71 43 73H60ZM63 46V73H78Z" fill="white" />
          <path d="M39 76H84L77 80H46" fill="#172b40" />
        </>
      );
    case 2:
      return (
        <>
          <path d="M0 120V68L31 46V120M120 120V68L92 46V120" fill="#eb8362" />
          <path d="M21 120V50L60 16L99 50V120" fill="#fde2a0" />
          <path d="M34 120V56L60 32L86 56V120" fill="#cb5341" />
          <path d="M45 120V74a15 15 0 1 1 30 0V120" fill="#211f39" />
          <path d="M35 120 50 94H70L85 120" fill="#f7aa56" />
        </>
      );
    case 3:
      return (
        <>
          <circle cx="59" cy="58" r="36" fill="#f58353" />
          <g stroke="#ffebb8" strokeWidth="2" fill="none">
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse
                key={i}
                cx="60"
                cy="65"
                rx="21"
                ry="54"
                transform={"rotate(" + i * 18 + " 60 65)"}
              />
            ))}
          </g>
        </>
      );
    case 4:
      return (
        <>
          <circle cx="73" cy="51" r="25" fill="#ffefc0" />
          <path d="M0 109Q31 10 120 110V120H0" fill="#861f41" />
          <path d="M0 120Q6 80 103 67Q89 91 120 110V120" fill="#481938" />
          <path d="M44 120Q55 92 73 80Q54 100 68 120" fill="#ffce98" />
        </>
      );
    case 5:
      return (
        <>
          <path d="M0 0H60V60H0M60 60H120V120H60" fill="#4072e5" />
          <circle cx="60" cy="60" r="41" fill="#ffcc4c" />
          <path
            d="M60 60V5A55 55 0 0 0 5 60H60V115A55 55 0 0 0 115 60"
            fill="#f45034"
          />
        </>
      );
    case 6:
      return (
        <>
          <circle cx="34" cy="31" r="18" fill="#f7cf67" />
          <path d="M0 105 25 53 41 67 72 20 120 86V120H0" fill="#b0c0a4" />
          <path d="M0 81 32 98 70 58 90 82 120 63V120H0" fill="#3e7464" />
          <path d="M0 110 83 91 120 104V120H0" fill="#132f33" />
        </>
      );
    default:
      return (
        <>
          <circle cx="63" cy="51" r="36" fill="#ffb532" />
          <path d="M-10 85 21 51 41 80 65 43 120 91V120H0" fill="#d34442" />
          <path d="M0 93 29 76 54 94 74 76 120 98V120H0" fill="#303667" />
          <path d="M8 118 80 94 120 107V120" fill="#1b223d" />
        </>
      );
  }
}
export default function Artwork({ book }) {
  const styleId = book.id % 8;
  return (
    <div aria-hidden="true" className={"spine art" + styleId}>
      <span className={book.titulli.length > 22 ? "long" : ""}>
        {book.titulli}
      </span>
      <svg viewBox="0 0 120 120">
        <Illustration styleId={styleId} />
      </svg>
    </div>
  );
}
