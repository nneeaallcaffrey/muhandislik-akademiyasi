"use client";

import { ReactNode, useState } from "react";

export type Field = {
  id: string;
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  aria: string;
  swatch?: string;
  onChange: (v: number) => void;
};

export type Preset = { id: string; label: string };

/**
 * Simulyatsiya boshqaruv paneli.
 *
 * A3 (Wolfram): namunaviy parametr to'plamlari — "shuni sinab ko'ring".
 * A9: klaviatura bilan boshqariladi, fokus ko'rinadi.
 */
export default function ParamPanel({
  title = "Parametrlar",
  fields,
  presets,
  presetTitle = "Namunaviy holatlar",
  activePreset,
  onPreset,
  footer,
}: {
  title?: string;
  fields: Field[];
  presets?: Preset[];
  presetTitle?: string;
  activePreset?: string | null;
  onPreset?: (id: string) => void;
  footer?: ReactNode;
}) {
  return (
    <div className="panel">
      <h5>{title}</h5>

      {fields.map((f) => (
        <div className="fld" key={f.id}>
          <div className="lab">
            <span className="nm">
              {f.swatch && (
                <span className="tag" style={{ background: f.swatch }} />
              )}
              {f.label}
            </span>
            <span className="val">{f.display}</span>
          </div>
          <input
            type="range"
            min={f.min}
            max={f.max}
            step={f.step ?? 1}
            value={f.value}
            aria-label={f.aria}
            onChange={(e) => f.onChange(Number(e.target.value))}
          />
        </div>
      ))}

      {presets && presets.length > 0 && (
        <div className="presets">
          <p>{presetTitle}</p>
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn"
              aria-pressed={activePreset === p.id}
              onClick={() => onPreset?.(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {footer}
    </div>
  );
}

/* ------------------------------------------------------------
   NATIJA KATAKLARI

   Sonli qiymatlar yashirin turadi: talaba avval chizmaga qarab
   o'zi baholaydi, keyin javobni ochadi. Bu passiv o'qishdan
   ko'ra faolroq o'rganishga undaydi.
   ------------------------------------------------------------ */

export function Readout({
  items,
  label = "Sonli qiymatlarni ko'rsatish",
  open: initial = false,
}: {
  items: { key: string; label: ReactNode; value: string }[];
  label?: string;
  open?: boolean;
}) {
  const [open, setOpen] = useState(initial);

  return (
    <div className={`reveal tone-result${open ? " is-open" : ""}`}>
      <div className="reveal-bar">
        <button
          type="button"
          className="reveal-btn"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="reveal-mark" aria-hidden="true">
            {open ? "−" : "+"}
          </span>
          {open ? "Qiymatlarni yashirish" : label}
        </button>
      </div>

      {open && (
        <div className={`out cols-${items.length}`}>
          {items.map((it) => (
            <div className="cell" key={it.key}>
              <p className="k">{it.label}</p>
              <p className="n">{it.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- holat izohi ---------- */

export function StateNote({
  tone = "reaction",
  children,
}: {
  tone?: "force" | "reaction" | "result";
  children: ReactNode;
}) {
  return (
    <div className={`state tone-${tone}`} role="status">
      {children}
    </div>
  );
}

/* ---------- simulyatsiya ramkasi ---------- */

export function SimFrame({
  caption,
  note,
  toolbar,
  children,
}: {
  caption: string;
  note?: string;
  toolbar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="plot">
      <figcaption>
        <span className="cap">{caption}</span>
        {note && <span className="note">{note}</span>}
      </figcaption>
      {toolbar && <div className="plot-toolbar">{toolbar}</div>}
      {children}
    </figure>
  );
}
