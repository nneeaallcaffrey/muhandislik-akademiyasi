"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 470;
const H = 350;
const PX = 50; // 50 px = 1 m

type Load = { x: number; y: number; fx: number; fy: number; nomi: string };

type Sample = {
  id: string;
  nomi: string;
  loads: Load[];
  izoh: string;
};

const SAMPLES: Sample[] = [
  {
    id: "umumiy",
    nomi: "Umumiy holat",
    loads: [
      { x: 140, y: 120, fx: 70, fy: 0, nomi: "1" },
      { x: 330, y: 130, fx: 0, fy: 62, nomi: "2" },
      { x: 240, y: 250, fx: -46, fy: -34, nomi: "3" },
    ],
    izoh:
      "Bosh vektor ham, bosh moment ham noldan farqli. Sistema bitta " +
      "kuch va bitta juft kuchga keltiriladi.",
  },
  {
    id: "juft",
    nomi: "Faqat juft kuch",
    loads: [
      { x: 150, y: 130, fx: 0, fy: -70, nomi: "1" },
      { x: 330, y: 130, fx: 0, fy: 70, nomi: "2" },
    ],
    izoh:
      "Bosh vektor nolga teng, bosh moment esa noldan farqli. Sistema " +
      "juft kuchga keltiriladi va uni bitta kuch bilan almashtirib " +
      "bo'lmaydi.",
  },
  {
    id: "natijaviy",
    nomi: "Natijaviy kuch",
    loads: [
      { x: 200, y: 140, fx: 50, fy: 40, nomi: "1" },
      { x: 200, y: 140, fx: 30, fy: -10, nomi: "2" },
    ],
    izoh:
      "Kuchlar bir nuqtada kesishadi. Keltirish markazini shu nuqtaga " +
      "olsak, bosh moment nolga aylanadi va sistema bitta natijaviy " +
      "kuchga keltiriladi.",
  },
  {
    id: "muvozanat",
    nomi: "Muvozanat",
    loads: [
      { x: 150, y: 130, fx: 60, fy: 0, nomi: "1" },
      { x: 330, y: 130, fx: -60, fy: 0, nomi: "2" },
    ],
    izoh:
      "Kuchlar bitta chiziqda yotadi, teng va qarama-qarshi. Bosh vektor " +
      "ham, bosh moment ham nolga teng — sistema muvozanatlashgan.",
  },
];

/**
 * Kuchlar sistemasini bir nuqtaga keltirish.
 *
 * Keltirish markazini surganda bosh vektor o'zgarmaydi (birinchi
 * invariant), bosh moment esa o'zgaradi. Bu ikki tushunchaning
 * tabiatidagi farqni bevosita ko'rsatadi.
 */
export default function ReductionDiagram() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [loads, setLoads] = useState<Load[]>(SAMPLES[0].loads);
  const [active, setActive] = useState<string | null>("umumiy");
  const [ox, setOx] = useState(240);
  const [oy, setOy] = useState(190);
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
      if (p) {
        setOx(Math.max(40, Math.min(430, p.x)));
        setOy(Math.max(40, Math.min(310, p.y)));
      }
    },
    onPointerMove: (e: PointerEvent) => {
      if (!dragging) return;
      const p = toSvg(e);
      if (p) {
        setOx(Math.max(40, Math.min(430, p.x)));
        setOy(Math.max(40, Math.min(310, p.y)));
      }
    },
    onPointerUp: () => setDragging(false),
    onPointerCancel: () => setDragging(false),
  };

  /* ---------- bosh vektor ---------- */
  let Rx = 0;
  let Ry = 0;
  for (const l of loads) {
    Rx += l.fx;
    Ry += -l.fy; // ekranda y pastga
  }
  const R = Math.hypot(Rx, Ry);

  /* ---------- bosh moment ---------- */
  let M = 0;
  for (const l of loads) {
    const rx = (l.x - ox) / PX;
    const ry = -(l.y - oy) / PX;
    M += rx * -l.fy - ry * l.fx;
  }

  const mR = 26 + Math.min(Math.abs(M) * 6, 30);
  const sample = SAMPLES.find((s) => s.id === active);

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Kuchlar sistemasi</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="btn"
                aria-pressed={active === s.id}
                onClick={() => {
                  setLoads(s.loads);
                  setActive(s.id);
                }}
              >
                {s.nomi}
              </button>
            ))}
          </div>
          <p className="drag-tip">
            Keltirish markazi <i>O</i> ni suring — bosh vektor
            o&apos;zgarmasligini kuzating
          </p>
        </div>

        <div>
          <SimFrame
            caption="Bir nuqtaga keltirish"
            note="Qizil — berilgan kuchlar, ko'k — keltirish natijasi"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              {...handlers}
              style={{ touchAction: "none" }}
              role="img"
              aria-label="Kuchlar sistemasini bir nuqtaga keltirish"
            >
              <Paper id={uid} w={W} h={H} />

              {/* jism konturi */}
              <path
                d="M110 90 L360 80 L390 250 L130 275 Z"
                fill="#fff"
                fillOpacity={0.65}
                stroke={C.ink40}
                strokeWidth={1.6}
              />

              {/* berilgan kuchlar */}
              {loads.map((l, i) => (
                <g key={i}>
                  <Arrow
                    svgId={uid}
                    x1={l.x}
                    y1={l.y}
                    x2={l.x + l.fx}
                    y2={l.y + l.fy}
                    color="force"
                    width={2.6}
                  />
                  <MathLabel
                    x={l.x + l.fx * 1.25}
                    y={l.y + l.fy * 1.25}
                    base="F"
                    sub={l.nomi}
                    color="force"
                    size={15}
                  />
                  <circle cx={l.x} cy={l.y} r={3.5} fill={C.ink} />
                </g>
              ))}

              {/* bosh moment */}
              {Math.abs(M) > 0.15 && (
                <>
                  <path
                    d={
                      M > 0
                        ? `M${ox + mR} ${oy} A${mR} ${mR} 0 1 0 ${ox} ${oy - mR}`
                        : `M${ox} ${oy - mR} A${mR} ${mR} 0 1 1 ${ox + mR} ${oy}`
                    }
                    fill="none"
                    stroke={C.reaction}
                    strokeWidth={2.6}
                    markerEnd={`url(#${uid}-arrow-reaction)`}
                  />
                  <MathLabel
                    x={ox - mR - 20}
                    y={oy + mR - 2}
                    base="M"
                    sub="O"
                    color="reaction"
                  />
                </>
              )}

              {/* bosh vektor */}
              {R > 3 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={ox}
                    y1={oy}
                    x2={ox + Rx}
                    y2={oy - Ry}
                    color="reaction"
                    width={3.2}
                  />
                  <MathLabel
                    x={ox + Rx * 1.22}
                    y={oy - Ry * 1.22}
                    base="R"
                    color="reaction"
                    size={18}
                  />
                </>
              )}

              {/* keltirish markazi */}
              <circle cx={ox} cy={oy} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <MathLabel x={ox + 20} y={oy + 20} base="O" size={16} />

              {R < 3 && Math.abs(M) < 0.15 && (
                <PlainLabel x={ox} y={oy - 40} size={14} color="result">
                  muvozanat
                </PlainLabel>
              )}

              {/* tutqich */}
              <circle cx={ox} cy={oy} r={22} fill={C.ink} fillOpacity={dragging ? 0.1 : 0.04} style={{ cursor: "grab" }} />
              <circle cx={ox} cy={oy} r={11} fill="#fff" stroke={C.ink} strokeWidth={2} style={{ cursor: "grab" }} />
              <path d={`M${ox - 4} ${oy} h8 M${ox} ${oy - 4} v8`} stroke={C.ink60} strokeWidth={1.6} />
            </svg>
          </SimFrame>

          <Readout
            items={[
              {
                key: "r",
                label: <>Bosh vektor <i>R</i></>,
                value: `${fmt(R, 0)} N`,
              },
              {
                key: "m",
                label: <>Bosh moment <i>M</i><sub>O</sub></>,
                value: `${fmt(M, 1)} N·m`,
              },
              {
                key: "i",
                label: "Ikkinchi invariant",
                value: fmt(0, 1),
              },
            ]}
          />

          {sample ? (
            <StateNote tone={R < 3 && Math.abs(M) < 0.15 ? "result" : "reaction"}>
              <b>{sample.nomi}.</b> {sample.izoh}
            </StateNote>
          ) : (
            <StateNote tone="reaction">
              <b>Bosh vektor o&apos;zgarmadi.</b> Keltirish markazini
              surganingizda <i>R</i> = {fmt(R, 0)} N bo&apos;lib qoladi — u
              faqat kuchlarning o&apos;ziga bog&apos;liq. Bosh moment esa
              markazga bog&apos;liq va u bilan birga o&apos;zgaradi. Aynan shu
              sababdan bosh vektor <b>invariant</b>, bosh moment esa
              invariant emas.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
