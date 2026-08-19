"use client";

import { ReactNode, useId, useState } from "react";

/**
 * Yashiriladigan blok.
 *
 * MDX'da mashqlarni o'rash uchun:
 *
 *   <Reveal label="Mashqlarni ochish">
 *     <Exercise ...>...</Exercise>
 *   </Reveal>
 *
 * Simulyatsiyalarda natija kataklarini yashirish uchun ham ishlatiladi:
 * talaba avval o'zi baholaydi, keyin javobni ochadi.
 */
export default function Reveal({
  label = "Ko'rsatish",
  hideLabel,
  note,
  open: initial = false,
  tone = "neutral",
  children,
}: {
  /** Yopiq holatdagi tugma matni */
  label?: string;
  /** Ochiq holatdagi tugma matni. Berilmasa "Yashirish" */
  hideLabel?: string;
  /** Tugma yonidagi qisqa izoh */
  note?: string;
  open?: boolean;
  tone?: "neutral" | "result";
  children: ReactNode;
}) {
  const uid = useId();
  const [open, setOpen] = useState(initial);

  return (
    <div className={`reveal tone-${tone}${open ? " is-open" : ""}`}>
      <div className="reveal-bar">
        <button
          type="button"
          className="reveal-btn"
          aria-expanded={open}
          aria-controls={uid}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="reveal-mark" aria-hidden="true">
            {open ? "−" : "+"}
          </span>
          {open ? hideLabel ?? "Yashirish" : label}
        </button>
        {note && !open && <span className="reveal-note">{note}</span>}
      </div>

      {open && (
        <div className="reveal-body" id={uid}>
          {children}
        </div>
      )}
    </div>
  );
}
