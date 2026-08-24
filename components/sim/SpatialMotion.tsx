"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";
import { project, norm, type P3, type View } from "@/lib/physics/three-d";

const W = 470;
const H = 380;
const h = 1e-3;

type Path3 = (t: number) => P3;

type Sample = {
  id: string;
  nomi: string;
  path: Path3;
  tMax: number;
  izoh: string;
};

const SAMPLES: Sample[] = [
  {
    id: "vint",
    nomi: "Vintli chiziq",
    path: (t) => ({
      x: 2 * Math.cos(1.1 * t),
      y: 2 * Math.sin(1.1 * t),
      z: 0.42 * t - 1.6,
    }),
    tMax: 8,
    izoh:
      "Nuqta aylana bo'ylab buriladi va bir vaqtda o'q bo'ylab siljiydi. " +
      "Tezlik moduli o'zgarmaydi, demak urinma tezlanish nolga teng. " +
      "Tezlanish esa noldan farqli — u aylanish o'qi tomon yo'nalgan.",
  },
  {
    id: "tekis",
    nomi: "Fazoviy to'g'ri chiziq",
    path: (t) => ({ x: 0.5 * t - 2, y: 0.35 * t - 1.4, z: 0.3 * t - 1.2 }),
    tMax: 8,
    izoh:
      "To'g'ri chiziqli tekis harakat. Tezlanish butunlay nolga teng: " +
      "na modul, na yo'nalish o'zgaradi.",
  },
  {
    id: "parabola",
    nomi: "Fazoda otilgan jism",
    path: (t) => ({
      x: 0.6 * t - 2.2,
      y: 0.4 * t - 1.5,
      z: 1.5 * t * 0.6 - 0.28 * t * t,
    }),
    tMax: 6.4,
    izoh:
      "Traektoriya vertikal tekislikda yotgan parabola. Tezlanish " +
      "o'zgarmas va vertikal pastga yo'nalgan — bu erkin tushish " +
      "tezlanishi.",
  },
  {
    id: "konus",
    nomi: "Konus bo'ylab spiral",
    path: (t) => ({
      x: (0.28 * t) * Math.cos(1.5 * t),
      y: (0.28 * t) * Math.sin(1.5 * t),
      z: 0.3 * t - 1.4,
    }),
    tMax: 8,
    izoh:
      "Radius vaqt bilan ortadi. Nuqta bir vaqtda uzoqlashadi va " +
      "buriladi — bu Koriolis hadining paydo bo'lish sharti (17-mavzu).",
  },
];

/**
 * Fazoviy harakat kinematikasi.
 *
 * Tezlik va tezlanish sonli differensiallash orqali topiladi, shuning
 * uchun ixtiyoriy parametrik traektoriya qo'shish mumkin — formulani
 * qo'lda chiqarish shart emas.
 */
export default function SpatialMotion({
  initial = "vint",
}: {
  initial?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [pick, setPick] = useState(initial);
  const [t, setT] = useState(3);
  const [az, setAz] = useState(34);
  const [el, setEl] = useState(24);
  const [playing, setPlaying] = useState(false);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const raf = useRef<number | null>(null);

  const s = SAMPLES.find((x) => x.id === pick) ?? SAMPLES[0];

  useEffect(() => {
    if (!playing) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setPlaying(false);
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setT((p) => (p + dt > s.tMax ? 0 : p + dt));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, s.tMax]);

  /* ---------- kinematika ---------- */
  const p0 = s.path(t - h);
  const p1 = s.path(t);
  const p2 = s.path(t + h);

  const v: P3 = {
    x: (p2.x - p0.x) / (2 * h),
    y: (p2.y - p0.y) / (2 * h),
    z: (p2.z - p0.z) / (2 * h),
  };
  const a: P3 = {
    x: (p2.x - 2 * p1.x + p0.x) / (h * h),
    y: (p2.y - 2 * p1.y + p0.y) / (h * h),
    z: (p2.z - 2 * p1.z + p0.z) / (h * h),
  };

  const speed = norm(v);
  const aMag = norm(a);
  const tau = speed > 1e-6 ? { x: v.x / speed, y: v.y / speed, z: v.z / speed } : { x: 1, y: 0, z: 0 };
  const at = a.x * tau.x + a.y * tau.y + a.z * tau.z;
  const an = Math.sqrt(Math.max(aMag * aMag - at * at, 0));
  const rho = an > 1e-4 ? (speed * speed) / an : Infinity;

  const view: View = { azimuth: az, elevation: el, scale: 44, cx: 235, cy: 230 };
  const P = (p: P3) => project(p, view);

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      (e.target as Element).setPointerCapture?.(e.pointerId);
      setDrag({ x: e.clientX, y: e.clientY });
    },
    onPointerMove: (e: PointerEvent) => {
      if (!drag) return;
      setAz((q) => (q + (e.clientX - drag.x) * 0.5) % 360);
      setEl((q) => Math.max(-90, Math.min(90, q - (e.clientY - drag.y) * 0.35)));
      setDrag({ x: e.clientX, y: e.clientY });
    },
    onPointerUp: () => setDrag(null),
    onPointerCancel: () => setDrag(null),
  };

  /* ---------- traektoriya ---------- */
  const trace: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const tt = (i / 240) * s.tMax;
    const q = P(s.path(tt));
    trace.push(`${i === 0 ? "M" : "L"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
  }

  const pp = P(p1);
  const vs = 0.34;
  const as = 0.24;

  const pv = P({ x: p1.x + v.x * vs, y: p1.y + v.y * vs, z: p1.z + v.z * vs });
  const pa = P({ x: p1.x + a.x * as, y: p1.y + a.y * as, z: p1.z + a.z * as });
  const shadow = P({ x: p1.x, y: p1.y, z: -1.8 });

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Harakat turi</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((x) => (
              <button
                key={x.id}
                type="button"
                className="btn"
                aria-pressed={pick === x.id}
                onClick={() => {
                  setPick(x.id);
                  setT(0);
                }}
              >
                {x.nomi}
              </button>
            ))}
          </div>

          <div className="fld" style={{ marginTop: 18 }}>
            <div className="lab">
              <span className="nm">
                Vaqt <i>t</i>
              </span>
              <span className="val">{fmt(t, 2)} s</span>
            </div>
            <input
              type="range"
              min={0}
              max={s.tMax}
              step={0.01}
              value={Math.min(t, s.tMax)}
              aria-label="Vaqt"
              onChange={(e) => {
                setPlaying(false);
                setT(Number(e.target.value));
              }}
            />
          </div>

          <button
            type="button"
            className="btn"
            aria-pressed={playing}
            onClick={() => setPlaying((q) => !q)}
          >
            {playing ? "To'xtatish" : "Harakatni boshlash"}
          </button>

          <p className="drag-tip">
            Sahnani sichqoncha bilan burib, traektoriyani turli tomondan
            ko&apos;ring
          </p>
        </div>

        <div>
          <SimFrame
            caption="Fazoviy harakat"
            note="Ko'k — tezlik, qizil — tezlanish"
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              {...handlers}
              style={{ touchAction: "none", cursor: drag ? "grabbing" : "grab" }}
              role="img"
              aria-label="Fazoviy traektoriya, tezlik va tezlanish"
            >
              <Paper id={uid} w={W} h={H} />

              {/* asos tekisligi */}
              {[-2, -1, 0, 1, 2].map((i) => (
                <g key={`g${i}`}>
                  <line
                    x1={P({ x: i, y: -2, z: -1.8 }).x}
                    y1={P({ x: i, y: -2, z: -1.8 }).y}
                    x2={P({ x: i, y: 2, z: -1.8 }).x}
                    y2={P({ x: i, y: 2, z: -1.8 }).y}
                    stroke={C.grid}
                    strokeWidth={0.8}
                  />
                  <line
                    x1={P({ x: -2, y: i, z: -1.8 }).x}
                    y1={P({ x: -2, y: i, z: -1.8 }).y}
                    x2={P({ x: 2, y: i, z: -1.8 }).x}
                    y2={P({ x: 2, y: i, z: -1.8 }).y}
                    stroke={C.grid}
                    strokeWidth={0.8}
                  />
                </g>
              ))}

              {/* o'qlar */}
              {(
                [
                  [{ x: 2.8, y: 0, z: -1.8 }, "x"],
                  [{ x: 0, y: 2.8, z: -1.8 }, "y"],
                  [{ x: 0, y: 0, z: 2.2 }, "z"],
                ] as [P3, string][]
              ).map(([q, nom]) => (
                <g key={nom}>
                  <line
                    x1={P({ x: 0, y: 0, z: -1.8 }).x}
                    y1={P({ x: 0, y: 0, z: -1.8 }).y}
                    x2={P(q).x}
                    y2={P(q).y}
                    stroke={C.ink40}
                    strokeWidth={1.3}
                  />
                  <MathLabel x={P(q).x + 10} y={P(q).y - 8} base={nom} size={15} />
                </g>
              ))}

              {/* traektoriya */}
              <path d={trace.join(" ")} fill="none" stroke={C.ink40} strokeWidth={2} />

              {/* soya — asos tekisligiga proyeksiya */}
              <line
                x1={pp.x}
                y1={pp.y}
                x2={shadow.x}
                y2={shadow.y}
                stroke={C.grid}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <circle cx={shadow.x} cy={shadow.y} r={3} fill={C.grid} />

              {/* tezlanish */}
              {aMag > 0.05 && (
                <>
                  <Arrow svgId={uid} x1={pp.x} y1={pp.y} x2={pa.x} y2={pa.y} color="force" width={2.6} />
                  <MathLabel x={pa.x + 16} y={pa.y + 14} base="a" color="force" size={16} />
                </>
              )}

              {/* tezlik */}
              <Arrow svgId={uid} x1={pp.x} y1={pp.y} x2={pv.x} y2={pv.y} color="reaction" width={3} />
              <MathLabel x={pv.x + 16} y={pv.y - 14} base="v" color="reaction" size={17} />

              <circle cx={pp.x} cy={pp.y} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <circle cx={pp.x} cy={pp.y} r={2.5} fill={C.ink} />

              <PlainLabel x={W - 24} y={26} size={13} anchor="end">
                {`${fmt(az, 0)}° / ${fmt(el, 0)}°`}
              </PlainLabel>
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "v", label: <>Tezlik <i>v</i></>, value: `${fmt(speed, 2)} m/s` },
              { key: "at", label: <><i>a</i><sub>τ</sub></>, value: `${fmt(at, 2)} m/s²` },
              { key: "an", label: <><i>a</i><sub>n</sub></>, value: `${fmt(an, 2)} m/s²` },
            ]}
          />

          <StateNote tone="reaction">
            <b>{s.nomi}.</b> {s.izoh}
            {isFinite(rho) && rho < 40 && (
              <> Egrilik radiusi: <i>ρ</i> = {fmt(rho, 2)} m.</>
            )}
          </StateNote>
        </div>
      </div>
    </div>
  );
}
