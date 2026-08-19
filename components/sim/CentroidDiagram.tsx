"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 460;
const H = 330;
const PX = 40; // 40 px = 1 dm

type Part = { x: number; y: number; w: number; h: number; sign: 1 | -1 };

type Sample = {
  id: string;
  nomi: string;
  parts: Part[];
  izoh: string;
};

const SAMPLES: Sample[] = [
  {
    id: "L",
    nomi: "L shaklidagi kesim",
    parts: [
      { x: 110, y: 90, w: 70, h: 170, sign: 1 },
      { x: 180, y: 200, w: 150, h: 60, sign: 1 },
    ],
    izoh:
      "Shakl ikkita to'g'ri to'rtburchakka bo'linadi. Har birining " +
      "maydoni va o'z markazi ma'lum, umumiy markaz esa statik momentlar " +
      "orqali topiladi.",
  },
  {
    id: "T",
    nomi: "T shaklidagi kesim",
    parts: [
      { x: 110, y: 90, w: 230, h: 56, sign: 1 },
      { x: 196, y: 146, w: 58, h: 130, sign: 1 },
    ],
    izoh:
      "Simmetriya o'qi bor: markaz albatta shu o'qda yotadi. Demak faqat " +
      "bitta koordinatani hisoblash kifoya.",
  },
  {
    id: "teshik",
    nomi: "Teshikli plastina",
    parts: [
      { x: 110, y: 90, w: 240, h: 180, sign: 1 },
      { x: 210, y: 130, w: 90, h: 90, sign: -1 },
    ],
    izoh:
      "Teshik manfiy maydon sifatida hisobga olinadi. Formulada uning " +
      "maydoni minus ishora bilan qatnashadi — markaz teshikdan " +
      "uzoqlashadi.",
  },
  {
    id: "uch",
    nomi: "Uch bo'lakli shakl",
    parts: [
      { x: 110, y: 200, w: 80, h: 70, sign: 1 },
      { x: 190, y: 140, w: 80, h: 130, sign: 1 },
      { x: 270, y: 90, w: 80, h: 180, sign: 1 },
    ],
    izoh:
      "Bo'laklar soni ixtiyoriy bo'lishi mumkin. Yig'indi har doim " +
      "maydonlar bo'yicha og'irlangan o'rtacha qiymatni beradi.",
  },
];

/**
 * Murakkab shaklning og'irlik markazi.
 *
 * Shakl to'g'ri to'rtburchaklarga bo'linadi, har birining markazi
 * ko'rinadi, umumiy markaz esa statik momentlar orqali hisoblanadi.
 * Bo'lakni surganda markaz darhol siljiydi.
 */
export default function CentroidDiagram() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [parts, setParts] = useState<Part[]>(SAMPLES[0].parts);
  const [active, setActive] = useState<string | null>("L");
  const [pick, setPick] = useState(0);
  const [dragging, setDragging] = useState(false);

  const toSvg = (e: PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  };

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      (e.target as Element).setPointerCapture?.(e.pointerId);
      setDragging(true);
      const p = toSvg(e);
      if (p) move(p.x, p.y);
    },
    onPointerMove: (e: PointerEvent) => {
      if (!dragging) return;
      const p = toSvg(e);
      if (p) move(p.x, p.y);
    },
    onPointerUp: () => setDragging(false),
    onPointerCancel: () => setDragging(false),
  };

  function move(x: number, y: number) {
    setParts((prev) =>
      prev.map((p, i) =>
        i === pick
          ? {
              ...p,
              x: Math.max(30, Math.min(W - p.w - 30, x - p.w / 2)),
              y: Math.max(30, Math.min(H - p.h - 30, y - p.h / 2)),
            }
          : p
      )
    );
    setActive(null);
  }

  /* ---------- statik momentlar ---------- */
  let A = 0;
  let Sx = 0;
  let Sy = 0;
  for (const p of parts) {
    const a = p.sign * ((p.w * p.h) / (PX * PX));
    const cx = (p.x + p.w / 2) / PX;
    const cy = (H - (p.y + p.h / 2)) / PX; // pastdan yuqoriga
    A += a;
    Sy += a * cx;
    Sx += a * cy;
  }
  const XC = A !== 0 ? Sy / A : 0;
  const YC = A !== 0 ? Sx / A : 0;

  const gx = XC * PX;
  const gy = H - YC * PX;

  const sample = SAMPLES.find((s) => s.id === active);

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Shakl namunalari</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="btn"
                aria-pressed={active === s.id}
                onClick={() => {
                  setParts(s.parts.map((p) => ({ ...p })));
                  setActive(s.id);
                  setPick(0);
                }}
              >
                {s.nomi}
              </button>
            ))}
          </div>

          <div className="presets">
            <p>Suriladigan bo&apos;lak</p>
            {parts.map((p, i) => (
              <button
                key={i}
                type="button"
                className="btn"
                aria-pressed={pick === i}
                onClick={() => setPick(i)}
              >
                {i + 1}-bo&apos;lak {p.sign < 0 ? "(teshik)" : ""}
              </button>
            ))}
          </div>

          <p className="drag-tip">
            Tanlangan bo&apos;lakni suring — umumiy markaz qanday
            siljishini kuzating
          </p>
        </div>

        <div>
          <SimFrame
            caption="Og'irlik markazi"
            note="Kulrang nuqtalar — bo'laklar markazi, yashil — umumiy markaz"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              {...handlers}
              style={{ touchAction: "none" }}
              role="img"
              aria-label="Murakkab shaklning og'irlik markazi"
            >
              <Paper id={uid} w={W} h={H} />

              {parts.map((p, i) => (
                <g key={i}>
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    fill={p.sign > 0 ? C.reaction : "#ffffff"}
                    fillOpacity={p.sign > 0 ? 0.12 : 1}
                    stroke={p.sign > 0 ? C.ink : C.force}
                    strokeWidth={2}
                    strokeDasharray={p.sign > 0 ? undefined : "6 4"}
                  />
                  <circle
                    cx={p.x + p.w / 2}
                    cy={p.y + p.h / 2}
                    r={4}
                    fill={p.sign > 0 ? C.ink60 : C.force}
                  />
                  <PlainLabel
                    x={p.x + p.w / 2}
                    y={p.y + p.h / 2 + 18}
                    size={13}
                    color={p.sign > 0 ? "ink" : "force"}
                  >
                    {`${i + 1}`}
                  </PlainLabel>
                </g>
              ))}

              {/* umumiy markaz */}
              <line x1={gx} y1={20} x2={gx} y2={H - 20} stroke={C.result} strokeWidth={1.2} strokeDasharray="5 4" />
              <line x1={20} y1={gy} x2={W - 20} y2={gy} stroke={C.result} strokeWidth={1.2} strokeDasharray="5 4" />
              <circle cx={gx} cy={gy} r={8} fill="#fff" stroke={C.result} strokeWidth={2.6} />
              <circle cx={gx} cy={gy} r={3} fill={C.result} />
              <MathLabel x={gx + 22} y={gy - 18} base="C" color="result" size={17} />

              {/* tutqich */}
              {parts[pick] && (
                <>
                  <circle
                    cx={parts[pick].x + parts[pick].w / 2}
                    cy={parts[pick].y + parts[pick].h / 2}
                    r={20}
                    fill={C.ink}
                    fillOpacity={dragging ? 0.1 : 0.05}
                    style={{ cursor: "grab" }}
                  />
                  <circle
                    cx={parts[pick].x + parts[pick].w / 2}
                    cy={parts[pick].y + parts[pick].h / 2}
                    r={11}
                    fill="#fff"
                    stroke={C.ink}
                    strokeWidth={2}
                    style={{ cursor: "grab" }}
                  />
                </>
              )}
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "a", label: <>Maydon <i>A</i></>, value: `${fmt(A, 2)} dm²` },
              { key: "x", label: <><i>x</i><sub>C</sub></>, value: `${fmt(XC, 2)} dm` },
              { key: "y", label: <><i>y</i><sub>C</sub></>, value: `${fmt(YC, 2)} dm` },
            ]}
          />

          {sample ? (
            <StateNote tone="reaction">
              <b>{sample.nomi}.</b> {sample.izoh}
            </StateNote>
          ) : (
            <StateNote tone="reaction">
              <b>Markaz maydonlar bo&apos;yicha og&apos;irlangan
              o&apos;rtacha.</b> Katta bo&apos;lak markazni o&apos;ziga
              ko&apos;proq tortadi. Bo&apos;lakni surganda statik momentlar
              o&apos;zgaradi va markaz darhol yangi joyga siljiydi.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
