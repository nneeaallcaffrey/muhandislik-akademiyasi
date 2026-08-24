"use client";

import { ReactNode, useId, useMemo, useState } from "react";
import katex from "katex";

/* ============================================================
   PROP ICHIDAGI FORMULALAR

   MDX faqat matn ichidagi $...$ ni qayta ishlaydi. Prop sifatida
   uzatilgan satrlar unga tushmaydi, shuning uchun ularni bu yerda
   o'zimiz render qilamiz.

   katex allaqachon bog'liqlik sifatida o'rnatilgan (rehype-katex
   uni ishlatadi), demak yangi paket kerak emas.
   ============================================================ */

function renderMath(src: string, display: boolean): string {
  try {
    return katex.renderToString(src, {
      displayMode: display,
      output: "html",
      throwOnError: false,
      strict: false,
    });
  } catch {
    return src;
  }
}

/**
 * Matndagi $...$ va $$...$$ bo'laklarini formulaga aylantiradi.
 * Qolgan qismi oddiy matn bo'lib qoladi.
 */
export function MathText({ children }: { children: string }) {
  const html = useMemo(() => {
    if (!children || children.indexOf("$") === -1) return null;

    // $$...$$ va $...$ bo'laklarini ajratamiz
    const parts = children.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);

    return parts
      .map((p) => {
        if (p.startsWith("$$") && p.endsWith("$$")) {
          return renderMath(p.slice(2, -2), true);
        }
        if (p.startsWith("$") && p.endsWith("$") && p.length > 2) {
          return renderMath(p.slice(1, -1), false);
        }
        // oddiy matn — HTML belgilarini xavfsizlantiramiz
        return p
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      })
      .join("");
  }, [children]);

  if (html === null) return <>{children}</>;
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/* ============================================================
   TAXMIN
   ============================================================ */

export function Taxmin({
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
      <p className="guess-q">
        <MathText>{savol}</MathText>
      </p>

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
              <MathText>{o}</MathText>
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
          {izoh && (
            <p className="guess-note">
              <MathText>{izoh}</MathText>
            </p>
          )}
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
          <span className="deep-title">
            <MathText>{sarlavha}</MathText>
          </span>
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

export function Chuqur({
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

export function Xato({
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

export function Chiqarish({
  nomi = "To'liq chiqarish",
  qadamlar,
  children,
}: {
  nomi?: string;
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

export function Qadam({
  nima,
  children,
}: {
  nima: string;
  children: ReactNode;
}) {
  return (
    <li className="derive-step">
      <p className="derive-why">
        <MathText>{nima}</MathText>
      </p>
      <div className="derive-math">{children}</div>
    </li>
  );
}

export function IsbotBlok({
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

export function Malumotnoma({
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
   TEKSHIRUV
   ============================================================ */

export function Tekshiruv({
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
      <p className="check-q">
        <MathText>{savol}</MathText>
      </p>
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
              <MathText>{o}</MathText>
            </button>
          );
        })}
      </div>
      {pick !== null && <div className="check-body">{children}</div>}
    </section>
  );
}

/* ============================================================
   ASOSIY G'OYA
   ============================================================ */

export function Asos({ children }: { children: ReactNode }) {
  return (
    <aside className="core">
      <p className="core-kind">Asosiy g&apos;oya</p>
      <div className="core-body">{children}</div>
    </aside>
  );
}
