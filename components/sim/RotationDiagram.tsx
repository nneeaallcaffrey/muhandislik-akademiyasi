"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C, AngleArc } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 460;
const H = 320;
const DEG = Math.PI / 180;
const OX = 130;
const OY = 175;
const PX = 46; // 46 px = 1 m

type Mode = "ilgarilanma" | "aylanma";

/** Jism nuqtalari — markazga nisbatan, metrda */
const POINTS = [
  { id: "A", x: 0.9, y: 0 },
  { id: "B", x: 1.9, y: 0 },
  { id: "C", x: 2.9, y: 0 },
  { id: "D", x: 1.9, y: 0.85 },
];

/**
 * Qattiq jismning ilgarilanma va aylanma harakati.
 *
 * Ilgarilanma harakatda barcha nuqtalarning tezligi bir xil.
 * Aylanma harakatda esa tezlik radiusga proportsional o'sadi —
 * bu farqni yonma-yon ko'rish tushunishni sezilarli osonlashtiradi.
 */
export default function RotationDiagram({
  initial = "aylanma",
}: {
  initial?: Mode;
}) {
  const uid = useId().replace(/:/g, "");
  const [mode, setMode] = useState<Mode>(initial);
  const [omega, setOmega] = useState(1.4);
  const [eps, setEps] = useState(0);
  const [phi, setPhi] = useState(24);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number | null>(null);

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
      setPhi((p) => (p + omega * dt * 57.3) % 360);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, omega]);

  const rot = mode === "aylanma" ? phi : 0;
  const shift = mode === "ilgarilanma" ? Math.sin(phi * DEG) * 0.8 : 0;

  const place = (p: { x: number; y: number }) => {
    if (mode === "ilgarilanma") {
      return { x: OX + (p.x + shift) * PX, y: OY - p.y * PX };
    }
    const c = Math.cos(rot * DEG);
    const s = Math.sin(rot * DEG);
    return {
      x: OX + (p.x * c - p.y * s) * PX,
      y: OY - (p.x * s + p.y * c) * PX,
    };
  };

  const vs = 34; // tezlik masshtabi

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Harakat turi</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            <button
              type="button"
              className="btn"
              aria-pressed={mode === "ilgarilanma"}
              onClick={() => setMode("ilgarilanma")}
            >
              Ilgarilanma harakat
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={mode === "aylanma"}
              onClick={() => setMode("aylanma")}
            >
              Aylanma harakat
            </button>
          </div>

          {mode === "aylanma" && (
            <>
              <div className="fld" style={{ marginTop: 18 }}>
                <div className="lab">
                  <span className="nm">
                    Burchak tezligi <i>ω</i>
                  </span>
                  <span className="val">{fmt(omega, 1)} rad/s</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={3}
                  step={0.1}
                  value={omega}
                  aria-label="Burchak tezligi"
                  onChange={(e) => setOmega(Number(e.target.value))}
                />
              </div>

              <div className="fld">
                <div className="lab">
                  <span className="nm">
                    Burchak tezlanishi <i>ε</i>
                  </span>
                  <span className="val">{fmt(eps, 1)} rad/s²</span>
                </div>
                <input
                  type="range"
                  min={-2}
                  max={2}
                  step={0.1}
                  value={eps}
                  aria-label="Burchak tezlanishi"
                  onChange={(e) => setEps(Number(e.target.value))}
                />
              </div>
            </>
          )}

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Burilish <i>φ</i>
              </span>
              <span className="val">{fmt(phi, 0)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={phi}
              aria-label="Burilish burchagi"
              onChange={(e) => {
                setPlaying(false);
                setPhi(Number(e.target.value));
              }}
            />
          </div>

          <button
            type="button"
            className="btn"
            aria-pressed={playing}
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? "To'xtatish" : "Harakatni boshlash"}
          </button>
        </div>

        <div>
          <SimFrame
            caption={mode === "aylanma" ? "Aylanma harakat" : "Ilgarilanma harakat"}
            note="Ko'k vektorlar — nuqtalarning tezliklari"
          >
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Qattiq jism harakati">
              <Paper id={uid} w={W} h={H} />

              {/* aylanish o'qi */}
              {mode === "aylanma" && (
                <>
                  {POINTS.map((p) => {
                    const r = Math.hypot(p.x, p.y);
                    return (
                      <circle
                        key={p.id}
                        cx={OX}
                        cy={OY}
                        r={r * PX}
                        fill="none"
                        stroke={C.grid}
                        strokeWidth={1}
                        strokeDasharray="4 4"
                      />
                    );
                  })}
                  <AngleArc cx={OX} cy={OY} radius={30} from={0} to={rot} />
                  <MathLabel
                    x={OX + 48 * Math.cos((rot / 2) * DEG)}
                    y={OY - 48 * Math.sin((rot / 2) * DEG)}
                    base="φ"
                    color="reaction"
                    size={15}
                  />
                </>
              )}

              {/* jism */}
              {(() => {
                const a = place(POINTS[0]);
                const c = place(POINTS[2]);
                const d = place(POINTS[3]);
                return (
                  <path
                    d={`M${OX} ${OY} L${c.x} ${c.y} L${d.x} ${d.y} Z`}
                    fill={C.reaction}
                    fillOpacity={0.1}
                    stroke={C.ink}
                    strokeWidth={2}
                  />
                );
              })()}

              {/* nuqtalar va tezliklar */}
              {POINTS.map((p) => {
                const s = place(p);
                const r = Math.hypot(p.x, p.y);
                let vx: number;
                let vy: number;
                if (mode === "ilgarilanma") {
                  vx = omega * 0.8;
                  vy = 0;
                } else {
                  // tezlik radiusga perpendikulyar
                  const ang = Math.atan2(OY - s.y, s.x - OX);
                  vx = -omega * r * Math.sin(ang);
                  vy = omega * r * Math.cos(ang);
                }
                const vmag = Math.hypot(vx, vy);
                return (
                  <g key={p.id}>
                    <Arrow
                      svgId={uid}
                      x1={s.x}
                      y1={s.y}
                      x2={s.x + vx * vs}
                      y2={s.y - vy * vs}
                      color="reaction"
                      width={2.6}
                    />
                    <MathLabel
                      x={s.x + vx * vs + 16}
                      y={s.y - vy * vs - 12}
                      base="v"
                      sub={p.id}
                      color="reaction"
                      size={15}
                    />
                    <circle cx={s.x} cy={s.y} r={5} fill="#fff" stroke={C.ink} strokeWidth={2} />
                    <MathLabel x={s.x - 16} y={s.y + 18} base={p.id} size={14} />
                    {mode === "aylanma" && (
                      <PlainLabel x={s.x + 4} y={s.y + 34} size={12.5}>
                        {`${fmt(vmag, 1)} m/s`}
                      </PlainLabel>
                    )}
                  </g>
                );
              })}

              {/* markaz */}
              <circle cx={OX} cy={OY} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <circle cx={OX} cy={OY} r={2.5} fill={C.ink} />
              <MathLabel x={OX - 20} y={OY + 20} base="O" size={15} />
            </svg>
          </SimFrame>

          <Readout
            items={
              mode === "aylanma"
                ? [
                    { key: "w", label: <>Burchak tezligi <i>ω</i></>, value: `${fmt(omega, 2)} rad/s` },
                    { key: "e", label: <>Burchak tezlanishi <i>ε</i></>, value: `${fmt(eps, 2)} rad/s²` },
                    { key: "vc", label: <>Eng uzoq nuqta <i>v</i><sub>C</sub></>, value: `${fmt(omega * 2.9, 2)} m/s` },
                  ]
                : [
                    { key: "v", label: "Barcha nuqtalarda", value: `${fmt(omega * 0.8, 2)} m/s` },
                    { key: "t", label: "Traektoriyalar", value: "bir xil" },
                    { key: "r", label: "Burilish", value: "yo'q" },
                  ]
            }
          />

          {mode === "aylanma" ? (
            <StateNote tone="reaction">
              <b>Tezlik radiusga proportsional.</b> Aylanish o&apos;qidan
              uzoqroq nuqta tezroq harakatlanadi: <i>v</i> = <i>ω</i> ·{" "}
              <i>r</i>. Vektorlar radiusga perpendikulyar va uchlari bitta
              to&apos;g&apos;ri chiziqda yotadi — bu tezliklar
              taqsimotining chiziqli ekanini bildiradi.
            </StateNote>
          ) : (
            <StateNote tone="result">
              <b>Barcha nuqtalarning tezligi bir xil.</b> Ilgarilanma
              harakatda jismning istalgan kesmasi o&apos;z-o&apos;ziga
              parallel ko&apos;chadi. Barcha nuqtalar bir xil shakldagi
              traektoriya chizadi va bir xil tezlanishga ega bo&apos;ladi.
              Shu sababdan bunday jismni bitta nuqta bilan almashtirish
              mumkin.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
