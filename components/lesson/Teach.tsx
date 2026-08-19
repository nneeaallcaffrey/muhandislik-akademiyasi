"use client";

import { ReactNode, useId, useState } from "react";

/* ============================================================
   TAXMIN

   Simulyatsiyadan OLDIN keladi. Talaba avval o'z javobini
   tanlaydi, keyingina natijani ko'radi. Bu passiv o'qishdan
   faol o'rganishga o'tkazadi.
   ============================================================ */

export function Taxmin({
  savol,
  variantlar,
  togri,
  izoh,
  children,
}: {
  savol: string;
  /** Variantlar ro'yxati, vertikal chiziq bilan ajratilgan */
  variantlar: string;
  /** To'g'ri variant raqami, 1 dan boshlab */
  togri: number;
  /** Javobdan keyin chiqadigan izoh */
  izoh?: string;
  /** Odatda simulyatsiya — javobdan keyin ochiladi */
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
   TIPIK XATO

   "Ko'pchilik shunday o'ylaydi — aslida esa shunday."
   Xatoni oldindan aytish uni tuzatishdan samaraliroq.
   ============================================================ */

export function Xato({
  fikr,
  children,
}: {
  /** Noto'g'ri fikr — qisqa, talaba tilida */
  fikr: string;
  /** Nima uchun noto'g'ri va to'g'risi nima */
  children: ReactNode;
}) {
  return (
    <section className="mistake">
      <p className="mistake-kind">Tipik xato</p>
      <p className="mistake-claim">&laquo;{fikr}&raquo;</p>
      <div className="mistake-body">{children}</div>
    </section>
  );
}

/* ============================================================
   QADAMLI CHIQARISH

   Har bir qadam ikki qismdan iborat: matematik amal va
   nima uchun aynan shunday qilinayotgani. Ikkinchisisiz
   chiqarish yodlashga aylanadi.
   ============================================================ */

export function Chiqarish({
  nomi = "Formulani chiqaramiz",
  children,
}: {
  nomi?: string;
  children: ReactNode;
}) {
  return (
    <section className="derive">
      <p className="derive-kind">{nomi}</p>
      <ol className="derive-list">{children}</ol>
    </section>
  );
}

export function Qadam({
  nima,
  children,
}: {
  /** Nima uchun shu qadam qilinmoqda */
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
   TEKSHIRUV

   Bo'lim oxiridagi kichik savol. Mashqlardan farqi: u
   yechimni emas, tushunishni tekshiradi va qisqa bo'ladi.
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
  /** Javob izohi */
  children: ReactNode;
}) {
  const opts = variantlar.split("|").map((s) => s.trim());
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick === togri;

  return (
    <section className={`check${pick !== null ? (ok ? " is-ok" : " is-wrong") : ""}`}>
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
