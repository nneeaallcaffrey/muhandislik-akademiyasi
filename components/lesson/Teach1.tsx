"use client";

import { ReactNode, useId, useState } from "react";

/* ============================================================
   TAXMIN — simulyatsiyadan oldin keladi
   ============================================================ */

export function Taxmin1({
  savol,
  variantlar,
  togri,
  izoh,
  children,
}: {
  savol: string;
  variantlar: string;
  togri: number;
  izoh?: string;
  children?: ReactNode;
}) {
  const uid = useId();
  const opts = variantlar.split("|").map((s) => s.trim());
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick === togri;

  return (
    <section className="guess" aria-labelledby={`${uid}-t`}>
      <p className="guess-kind" id={`${uid}-t`}>
        Avval taxmin qiling
      </p>
      <p className="guess-q">{savol}</p>

      <div className="guess-opts">
        {opts.map((o, i) => {
          const n = i + 1;
          const chosen = pick === n;
          const cls = chosen
            ? n === togri
              ? " is-correct"
              : " is-wrong"
            : pick !== null && n === togri
            ? " is-answer"
            : "";
          return (
            <button
              key={n}
              type="button"
              className={`guess-opt${cls}`}
              aria-pressed={chosen}
              onClick={() => setPick(n)}
            >
              {o}
            </button>
          );
        })}
      </div>

      {pick !== null && (
        <>
          <p className={`guess-verdict ${ok ? "is-ok" : "is-wrong"}`}>
            {ok
              ? "Taxminingiz to'g'ri chiqdi."
              : "Taxmin noto'g'ri — bu normal, mavzu aynan shu haqda."}
          </p>
          {izoh && <p className="guess-note">{izoh}</p>}
          {children && <div className="guess-body">{children}</div>}
        </>
      )}

      {pick === null && children && (
        <p className="guess-locked">
          Variantni tanlagandan keyin chizma ochiladi
        </p>
      )}
    </section>
  );
}

/* ============================================================
   OCHILADIGAN BLOK — umumiy asos

   Yopiq turadi va o'zini o'zi tanishtiradi: sarlavha ichida
   nima borligini va taxminan qancha ekanini aytadi. Shunda
   talaba ochish yoki ochmaslikni ongli tanlaydi.
   ============================================================ */

function Disclosure({
  kind,
  sarlavha,
  hajm,
  tone = "neutral",
  children,
}: {
  kind: string;
  sarlavha: string;
  hajm?: string;
  tone?: "neutral" | "force" | "reaction" | "result";
  children: ReactNode;
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);

  return (
    <section className={`deep tone-${tone}${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="deep-head"
        aria-expanded={open}
        aria-controls={uid}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="deep-mark" aria-hidden="true">
          {open ? "−" : "+"}
        </span>
        <span className="deep-text">
          <span className="deep-kind">{kind}</span>
          <span className="deep-title">{sarlavha}</span>
        </span>
        {hajm && !open && <span className="deep-size">{hajm}</span>}
      </button>

      {open && (
        <div className="deep-body" id={uid}>
          {children}
        </div>
      )}
    </section>
  );
}

/** Umumiy chuqurlashtirish bloki */
export function Chuqur1({
  sarlavha,
  hajm,
  children,
}: {
  sarlavha: string;
  hajm?: string;
  children: ReactNode;
}) {
  return (
    <Disclosure kind="Chuqurroq" sarlavha={sarlavha} hajm={hajm}>
      {children}
    </Disclosure>
  );
}

/* ============================================================
   TIPIK XATO — yopiq, sarlavhada xato fikrning o'zi turadi
   ============================================================ */

export function Xato1({
  fikr,
  children,
}: {
  fikr: string;
  children: ReactNode;
}) {
  return (
    <Disclosure kind="Tipik xato" sarlavha={`«${fikr}»`} tone="force">
      {children}
    </Disclosure>
  );
}

/* ============================================================
   QADAMLI CHIQARISH — yopiq, qadamlar soni sarlavhada
   ============================================================ */

export function Chiqarish1({
  nomi = "To'liq chiqarish",
  qadamlar,
  children,
}: {
  nomi?: string;
  /** Qadamlar soni — talaba ochishdan oldin bilsin */
  qadamlar?: number;
  children: ReactNode;
}) {
  return (
    <Disclosure
      kind="Chiqarish"
      sarlavha={nomi}
      hajm={qadamlar ? `${qadamlar} qadam` : undefined}
      tone="reaction"
    >
      <ol className="derive-list">{children}</ol>
    </Disclosure>
  );
}

export function Qadam1({
  nima,
  children,
}: {
  nima: string;
  children: ReactNode;
}) {
  return (
    <li className="derive-step">
      <p className="derive-why">{nima}</p>
      <div className="derive-math">{children}</div>
    </li>
  );
}

/* ============================================================
   ISBOT — yopiq
   ============================================================ */

export function IsbotBlok1({
  nomi = "Isbot",
  children,
}: {
  nomi?: string;
  children: ReactNode;
}) {
  return (
    <Disclosure kind="Isbot" sarlavha={nomi} tone="reaction">
      {children}
      <p className="deep-end" aria-label="isbot tugadi">
        ∎
      </p>
    </Disclosure>
  );
}

/* ============================================================
   MA'LUMOTNOMA — ta'rif va teoremalar ixcham to'plamda
   ============================================================ */

export function Malumotnoma1({
  sarlavha = "Ta'riflar va teoremalar",
  children,
}: {
  sarlavha?: string;
  children: ReactNode;
}) {
  return (
    <Disclosure kind="Ma'lumotnoma" sarlavha={sarlavha} tone="result">
      {children}
    </Disclosure>
  );
}

/* ============================================================
   TEKSHIRUV — doim ko'rinadi, qisqa
   ============================================================ */

export function Tekshiruv1({
  savol,
  variantlar,
  togri,
  children,
}: {
  savol: string;
  variantlar: string;
  togri: number;
  children: ReactNode;
}) {
  const opts = variantlar.split("|").map((s) => s.trim());
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick === togri;

  return (
    <section
      className={`check${pick !== null ? (ok ? " is-ok" : " is-wrong") : ""}`}
    >
      <p className="check-kind">Tekshiruv</p>
      <p className="check-q">{savol}</p>
      <div className="check-opts">
        {opts.map((o, i) => {
          const n = i + 1;
          const chosen = pick === n;
          const cls = chosen
            ? n === togri
              ? " is-correct"
              : " is-wrong"
            : pick !== null && n === togri
            ? " is-answer"
            : "";
          return (
            <button
              key={n}
              type="button"
              className={`check-opt${cls}`}
              aria-pressed={chosen}
              onClick={() => setPick(n)}
            >
              {o}
            </button>
          );
        })}
      </div>
      {pick !== null && <div className="check-body">{children}</div>}
    </section>
  );
}

/* ============================================================
   ASOSIY G'OYA — darsning o'zagi, ko'zga tashlanadi
   ============================================================ */

export function Asos1({ children }: { children: ReactNode }) {
  return (
    <aside className="core">
      <p className="core-kind">Asosiy g&apos;oya</p>
      <div className="core-body">{children}</div>
    </aside>
  );
}
