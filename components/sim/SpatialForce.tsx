"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";
import {
  project,
  directionAngles,
  momentAboutAxis,
  norm,
  type P3,
  type View,
} from "@/lib/physics/three-d";

const W = 470;
const H = 380;

type Mode = "proyeksiya" | "moment";

type Sample = {
  id: string;
  nomi: string;
  F: P3;
  r: P3;
  izoh: string;
};

const SAMPLES: Sample[] = [
  {
    id: "umumiy",
    nomi: "Umumiy holat",
    F: { x: 2, y: 3, z: 6 },
    r: { x: 2, y: 0, z: 0 },
    izoh:
      "Kuch uchala o'qqa ham proyeksiya beradi. Moduli " +
      "F = √(2² + 3² + 6²) = 7 — bu Pifagor teoremasining fazoviy " +
      "ko'rinishi.",
  },
  {
    id: "parallel",
    nomi: "Kuch o'qqa parallel",
    F: { x: 0, y: 0, z: 6 },
    r: { x: 2.4, y: 0, z: 0 },
    izoh:
      "Kuch z o'qiga parallel. Uning xy tekisligidagi proyeksiyasi nolga " +
      "teng, demak z o'qiga nisbatan momenti ham nol.",
  },
  {
    id: "kesadi",
    nomi: "Kuch o'qni kesib o'tadi",
    F: { x: 0, y: 4, z: 4 },
    r: { x: 0, y: 0, z: 2 },
    izoh:
      "Kuchning qo'yilish nuqtasi z o'qida yotibdi. Proyeksiyaning " +
      "yelkasi nolga teng, demak z o'qiga nisbatan moment ham nol — " +
      "kuch va o'q bitta tekislikda.",
  },
  {
    id: "maksimal",
    nomi: "Moment maksimal",
    F: { x: 0, y: 5, z: 0 },
    r: { x: 2.4, y: 0, z: 1.5 },
    izoh:
      "Kuch z o'qiga perpendikulyar va uni kesib o'tmaydi. Yelka eng " +
      "katta, demak moment ham maksimal.",
  },
];

/**
 * Fazoviy kuch: proyeksiyalar va o'qlarga nisbatan momentlar.
 *
 * Sahnani sichqoncha bilan burish mumkin — bu fazoviy tasavvurni
 * shakllantirishning eng samarali usuli. Yassi rasmda ko'rinmaydigan
 * geometrik munosabatlar burilishda darhol oydinlashadi.
 */
export default function SpatialForce() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [az, setAz] = useState(38);
  const [el, setEl] = useState(26);
  const [mode, setMode] = useState<Mode>("proyeksiya");
  const [pick, setPick] = useState("umumiy");
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);

  const s = SAMPLES.find((x) => x.id === pick) ?? SAMPLES[0];
  const F = s.F;
  const r = s.r;

  const view: View = { azimuth: az, elevation: el, scale: 34, cx: 210, cy: 230 };
  const P = (p: P3) => project(p, view);

  const O: P3 = { x: 0, y: 0, z: 0 };
  const A: P3 = r;                       // kuchning qo'yilish nuqtasi
  const tip: P3 = {
    x: A.x + F.x * 0.42,
    y: A.y + F.y * 0.42,
    z: A.z + F.z * 0.42,
  };

  const L = 3.2; // o'q uzunligi
  const Fn = norm(F);
  const ang = directionAngles(F);

  const Mx = momentAboutAxis(r, F, { x: 1, y: 0, z: 0 });
  const My = momentAboutAxis(r, F, { x: 0, y: 1, z: 0 });
  const Mz = momentAboutAxis(r, F, { x: 0, y: 0, z: 1 });

  /* ---------- sahnani burish ---------- */
  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      (e.target as Element).setPointerCapture?.(e.pointerId);
      setDrag({ x: e.clientX, y: e.clientY });
    },
    onPointerMove: (e: PointerEvent) => {
      if (!drag) return;
      setAz((v) => (v + (e.clientX - drag.x) * 0.5) % 360);
      setEl((v) => Math.max(-12, Math.min(82, v - (e.clientY - drag.y) * 0.35)));
      setDrag({ x: e.clientX, y: e.clientY });
    },
    onPointerUp: () => setDrag(null),
    onPointerCancel: () => setDrag(null),
  };

  /* ---------- yordamchi chizmalar ---------- */
  const pO = P(O);
  const pA = P(A);
  const pTip = P(tip);

  // xy tekisligidagi proyeksiya
  const Fxy: P3 = { x: A.x + F.x * 0.42, y: A.y + F.y * 0.42, z: 0 };
  const Axy: P3 = { x: A.x, y: A.y, z: 0 };

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Namunaviy holatlar</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((x) => (
              <button
                key={x.id}
                type="button"
                className="btn"
                aria-pressed={pick === x.id}
                onClick={() => setPick(x.id)}
              >
                {x.nomi}
              </button>
            ))}
          </div>

          <div className="fld" style={{ marginTop: 18 }}>
            <div className="lab">
              <span className="nm">Burilish</span>
              <span className="val">{fmt(az, 0)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={((az % 360) + 360) % 360}
              aria-label="Sahnani burish"
              onChange={(e) => setAz(Number(e.target.value))}
            />
          </div>

          <div className="fld">
            <div className="lab">
              <span className="nm">Ko&apos;tarilish</span>
              <span className="val">{fmt(el, 0)}°</span>
            </div>
            <input
              type="range"
              min={-12}
              max={82}
              step={1}
              value={el}
              aria-label="Kamera ko'tarilishi"
              onChange={(e) => setEl(Number(e.target.value))}
            />
          </div>

          <p className="drag-tip">
            Sahnani sichqoncha bilan torting — turli tomondan qarab ko&apos;ring
          </p>
        </div>

        <div>
          <SimFrame
            caption="Fazoviy kuch"
            note={
              mode === "proyeksiya"
                ? "Ko'k — o'qlardagi proyeksiyalar"
                : "Yashil — o'qqa nisbatan momentlar"
            }
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={mode === "proyeksiya"}
                  onClick={() => setMode("proyeksiya")}
                >
                  Proyeksiyalar
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={mode === "moment"}
                  onClick={() => setMode("moment")}
                >
                  Momentlar
                </button>
              </div>
            }
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              {...handlers}
              style={{ touchAction: "none", cursor: drag ? "grabbing" : "grab" }}
              role="img"
              aria-label="Fazoviy kuch va uning proyeksiyalari"
            >
              <Paper id={uid} w={W} h={H} />

              {/* xy tekisligi — panjara */}
              {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
                <g key={`g${i}`}>
                  <line
                    {...lineProps(P({ x: i, y: -3, z: 0 }), P({ x: i, y: 3, z: 0 }))}
                    stroke={C.grid}
                    strokeWidth={0.8}
                  />
                  <line
                    {...lineProps(P({ x: -3, y: i, z: 0 }), P({ x: 3, y: i, z: 0 }))}
                    stroke={C.grid}
                    strokeWidth={0.8}
                  />
                </g>
              ))}

              {/* koordinata o'qlari */}
              <Arrow svgId={uid} {...arrowProps(pO, P({ x: L, y: 0, z: 0 }))} color="ink" width={1.8} />
              <Arrow svgId={uid} {...arrowProps(pO, P({ x: 0, y: L, z: 0 }))} color="ink" width={1.8} />
              <Arrow svgId={uid} {...arrowProps(pO, P({ x: 0, y: 0, z: L }))} color="ink" width={1.8} />
              <MathLabel {...P({ x: L + 0.4, y: 0, z: 0 })} base="x" size={16} />
              <MathLabel {...P({ x: 0, y: L + 0.4, z: 0 })} base="y" size={16} />
              <MathLabel {...P({ x: 0, y: 0, z: L + 0.4 })} base="z" size={16} />

              {/* radius-vektor */}
              {norm(r) > 0.05 && (
                <>
                  <line {...lineProps(pO, pA)} stroke={C.result} strokeWidth={2} strokeDasharray="5 4" />
                  <MathLabel
                    x={(pO.x + pA.x) / 2 + 12}
                    y={(pO.y + pA.y) / 2 - 12}
                    base="r"
                    color="result"
                    size={15}
                  />
                </>
              )}

              {mode === "proyeksiya" ? (
                <>
                  {/* xy tekisligiga tushirish */}
                  <line {...lineProps(pTip, P(Fxy))} stroke={C.ink40} strokeWidth={1} strokeDasharray="3 3" />
                  <line {...lineProps(pA, P(Axy))} stroke={C.ink40} strokeWidth={1} strokeDasharray="3 3" />

                  {/* Fxy proyeksiyasi */}
                  <Arrow svgId={uid} {...arrowProps(P(Axy), P(Fxy))} color="reaction" width={2.2} opacity={0.7} />
                  <MathLabel
                    x={P(Fxy).x + 18}
                    y={P(Fxy).y + 16}
                    base="F"
                    sub="xy"
                    color="reaction"
                    size={14}
                  />

                  {/* o'qlardagi proyeksiyalar */}
                  {Math.abs(F.x) > 0.05 && (
                    <Arrow svgId={uid} {...arrowProps(pO, P({ x: F.x * 0.42, y: 0, z: 0 }))} color="reaction" width={3} />
                  )}
                  {Math.abs(F.y) > 0.05 && (
                    <Arrow svgId={uid} {...arrowProps(pO, P({ x: 0, y: F.y * 0.42, z: 0 }))} color="reaction" width={3} />
                  )}
                  {Math.abs(F.z) > 0.05 && (
                    <Arrow svgId={uid} {...arrowProps(pO, P({ x: 0, y: 0, z: F.z * 0.42 }))} color="reaction" width={3} />
                  )}
                </>
              ) : (
                <>
                  {/* moment o'qlari — kattaligi bilan */}
                  {[
                    { m: Mx, u: { x: 1, y: 0, z: 0 } as P3, nom: "x" },
                    { m: My, u: { x: 0, y: 1, z: 0 } as P3, nom: "y" },
                    { m: Mz, u: { x: 0, y: 0, z: 1 } as P3, nom: "z" },
                  ].map(({ m, u, nom }) =>
                    Math.abs(m) > 0.1 ? (
                      <g key={nom}>
                        <Arrow
                          svgId={uid}
                          {...arrowProps(
                            pO,
                            P({
                              x: u.x * m * 0.2,
                              y: u.y * m * 0.2,
                              z: u.z * m * 0.2,
                            })
                          )}
                          color="result"
                          width={3.4}
                        />
                        <MathLabel
                          x={P({ x: u.x * m * 0.2, y: u.y * m * 0.2, z: u.z * m * 0.2 }).x + 16}
                          y={P({ x: u.x * m * 0.2, y: u.y * m * 0.2, z: u.z * m * 0.2 }).y - 14}
                          base="M"
                          sub={nom}
                          color="result"
                          size={15}
                        />
                      </g>
                    ) : null
                  )}
                </>
              )}

              {/* kuch vektori */}
              <Arrow svgId={uid} {...arrowProps(pA, pTip)} color="force" width={3.4} />
              <MathLabel x={pTip.x + 16} y={pTip.y - 14} base="F" color="force" size={18} />

              <circle cx={pA.x} cy={pA.y} r={4.5} fill={C.ink} />
              <circle cx={pO.x} cy={pO.y} r={5} fill="#fff" stroke={C.ink} strokeWidth={2} />
              <MathLabel x={pO.x - 18} y={pO.y + 18} base="O" size={15} />

              <PlainLabel x={W - 80} y={26} size={13} anchor="end">
                {`${fmt(az, 0)}° / ${fmt(el, 0)}°`}
              </PlainLabel>
            </svg>
          </SimFrame>

          {mode === "proyeksiya" ? (
            <Readout
              items={[
                { key: "f", label: <>Modul <i>F</i></>, value: `${fmt(Fn, 2)} N` },
                {
                  key: "p",
                  label: "Proyeksiyalar",
                  value: `${fmt(F.x, 1)}; ${fmt(F.y, 1)}; ${fmt(F.z, 1)}`,
                },
                {
                  key: "c",
                  label: "Burchaklar",
                  value: `${fmt(ang.a, 0)}°; ${fmt(ang.b, 0)}°; ${fmt(ang.g, 0)}°`,
                },
              ]}
            />
          ) : (
            <Readout
              items={[
                { key: "mx", label: <><i>M</i><sub>x</sub></>, value: `${fmt(Mx, 2)} N·m` },
                { key: "my", label: <><i>M</i><sub>y</sub></>, value: `${fmt(My, 2)} N·m` },
                { key: "mz", label: <><i>M</i><sub>z</sub></>, value: `${fmt(Mz, 2)} N·m` },
              ]}
            />
          )}

          <StateNote tone={mode === "proyeksiya" ? "reaction" : "result"}>
            <b>{s.nomi}.</b> {s.izoh}
          </StateNote>
        </div>
      </div>
    </div>
  );
}

/* ---------- yordamchi ---------- */

function lineProps(a: { x: number; y: number }, b: { x: number; y: number }) {
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}

function arrowProps(a: { x: number; y: number }, b: { x: number; y: number }) {
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}
