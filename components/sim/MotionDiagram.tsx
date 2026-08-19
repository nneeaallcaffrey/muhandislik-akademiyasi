"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";
import { motionAt, polarAt, PATHS } from "@/lib/physics/kinematics";

const W = 470;
const H = 340;
const OX = 235;   // koordinata boshi
const OY = 200;
const PX = 52;    // 52 px = 1 m

type Mode = "tabiiy" | "qutb";

const SAMPLES = [
  { id: "togri-tekis", nomi: "To'g'ri chiziqli tekis", tMax: 5, izoh:
    "Tezlik moduli ham, yo'nalishi ham o'zgarmaydi. Ikkala tezlanish " +
    "tashkil etuvchisi nolga teng: harakat tekis." },
  { id: "togri-tezlanuvchan", nomi: "To'g'ri chiziqli tezlanuvchan", tMax: 5, izoh:
    "Yo'nalish o'zgarmaydi, demak normal tezlanish nolga teng. Faqat " +
    "urinma tezlanish bor — u tezlik modulini oshiradi." },
  { id: "aylana", nomi: "Aylana bo'ylab tekis", tMax: 10.5, izoh:
    "Tezlik moduli o'zgarmaydi, demak urinma tezlanish nolga teng. " +
    "Faqat normal tezlanish bor — u tezlik yo'nalishini burib turadi." },
  { id: "parabola", nomi: "Otilgan jism", tMax: 6.5, izoh:
    "Ikkala tashkil etuvchi ham noldan farqli. Yuqori nuqtada urinma " +
    "tezlanish nolga aylanadi — aynan shu yerda tezlik minimal." },
  { id: "ellips", nomi: "Ellips bo'ylab", tMax: 11.4, izoh:
    "Egrilik radiusi doim o'zgaradi: uchlarda kichik, yon tomonlarda " +
    "katta. Shunga mos ravishda normal tezlanish ham o'zgaradi." },
];

/**
 * Nuqta kinematikasi: traektoriya, tezlik va tezlanish.
 *
 * Tezlanish ikki xil yoyilishda ko'rsatiladi — tabiiy o'qlarda
 * (urinma va normal) hamda qutb koordinatalarida.
 */
export default function MotionDiagram({
  initial = "parabola",
}: {
  initial?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [key, setKey] = useState(initial);
  const [t, setT] = useState(2.4);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>("tabiiy");
  const raf = useRef<number | null>(null);

  const sample = SAMPLES.find((s) => s.id === key) ?? SAMPLES[0];
  const path = PATHS[key];
  const m = motionAt(path, t);
  const p = polarAt(m);

  /* ---------- animatsiya ---------- */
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
      setT((prev) => (prev + dt > sample.tMax ? 0 : prev + dt));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, sample.tMax]);

  /* ---------- ekran koordinatalari ---------- */
  const sx = (x: number) => OX + x * PX;
  const sy = (y: number) => OY - y * PX;

  // traektoriya
  const pts: string[] = [];
  for (let i = 0; i <= 220; i++) {
    const tt = (i / 220) * sample.tMax;
    const q = path(tt);
    pts.push(`${i === 0 ? "M" : "L"}${sx(q.x).toFixed(1)} ${sy(q.y).toFixed(1)}`);
  }

  const px0 = sx(m.r.x);
  const py0 = sy(m.r.y);

  const vs = 0.62;   // tezlik masshtabi
  const as = 0.85;   // tezlanish masshtabi

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Harakat turi</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="btn"
                aria-pressed={key === s.id}
                onClick={() => {
                  setKey(s.id);
                  setT(0);
                }}
              >
                {s.nomi}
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
              max={sample.tMax}
              step={0.01}
              value={t}
              aria-label="Vaqt, sekund"
              onChange={(e) => {
                setPlaying(false);
                setT(Number(e.target.value));
              }}
            />
          </div>

          <button
            type="button"
            className="btn"
            style={{ marginTop: 4 }}
            aria-pressed={playing}
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? "To'xtatish" : "Harakatni boshlash"}
          </button>
        </div>

        <div>
          <SimFrame
            caption="Traektoriya va vektorlar"
            note="Ko'k — tezlik, qizil — tezlanish tashkil etuvchilari"
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={mode === "tabiiy"}
                  onClick={() => setMode("tabiiy")}
                >
                  Tabiiy o&apos;qlar
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={mode === "qutb"}
                  onClick={() => setMode("qutb")}
                >
                  Qutb koordinatalari
                </button>
              </div>
            }
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Nuqtaning traektoriyasi, tezlik va tezlanish vektorlari"
            >
              <Paper id={uid} w={W} h={H} />

              {/* o'qlar */}
              <line x1={20} y1={OY} x2={W - 20} y2={OY} stroke={C.grid} strokeWidth={1.2} />
              <line x1={OX} y1={20} x2={OX} y2={H - 20} stroke={C.grid} strokeWidth={1.2} />
              <MathLabel x={W - 14} y={OY} base="x" size={15} />
              <MathLabel x={OX} y={14} base="y" size={15} />

              {/* traektoriya */}
              <path d={pts.join(" ")} fill="none" stroke={C.ink40} strokeWidth={1.8} />

              {/* egrilik doirasi */}
              {mode === "tabiiy" && isFinite(m.rho) && m.rho < 6 && (
                <circle
                  cx={px0 + m.n.x * m.rho * PX}
                  cy={py0 - m.n.y * m.rho * PX}
                  r={m.rho * PX}
                  fill="none"
                  stroke={C.result}
                  strokeWidth={1.2}
                  strokeDasharray="5 4"
                  opacity={0.7}
                />
              )}

              {/* radius-vektor */}
              {mode === "qutb" && (
                <>
                  <Arrow svgId={uid} x1={OX} y1={OY} x2={px0} y2={py0} color="result" width={2} />
                  <MathLabel
                    x={(OX + px0) / 2 + 14}
                    y={(OY + py0) / 2 - 14}
                    base="r"
                    color="result"
                    size={16}
                  />
                </>
              )}

              {/* tezlanish tashkil etuvchilari */}
              {mode === "tabiiy" ? (
                <>
                  {Math.abs(m.at) > 0.05 && (
                    <>
                      <Arrow
                        svgId={uid}
                        x1={px0}
                        y1={py0}
                        x2={px0 + m.tau.x * m.at * PX * as}
                        y2={py0 - m.tau.y * m.at * PX * as}
                        color="force"
                        width={2.6}
                      />
                      <MathLabel
                        x={px0 + m.tau.x * m.at * PX * as + m.tau.y * 20}
                        y={py0 - m.tau.y * m.at * PX * as + m.tau.x * 20}
                        base="a"
                        sub="τ"
                        color="force"
                        size={15}
                      />
                    </>
                  )}
                  {m.an > 0.05 && (
                    <>
                      <Arrow
                        svgId={uid}
                        x1={px0}
                        y1={py0}
                        x2={px0 + m.n.x * m.an * PX * as}
                        y2={py0 - m.n.y * m.an * PX * as}
                        color="force"
                        width={2.6}
                      />
                      <MathLabel
                        x={px0 + m.n.x * m.an * PX * as - m.n.y * 20}
                        y={py0 - m.n.y * m.an * PX * as - m.n.x * 20}
                        base="a"
                        sub="n"
                        color="force"
                        size={15}
                      />
                    </>
                  )}
                </>
              ) : (
                <>
                  <Arrow
                    svgId={uid}
                    x1={px0}
                    y1={py0}
                    x2={px0 + m.a.x * PX * as}
                    y2={py0 - m.a.y * PX * as}
                    color="force"
                    width={2.6}
                  />
                  <MathLabel
                    x={px0 + m.a.x * PX * as + 18}
                    y={py0 - m.a.y * PX * as + 12}
                    base="a"
                    color="force"
                    size={16}
                  />
                </>
              )}

              {/* tezlik */}
              <Arrow
                svgId={uid}
                x1={px0}
                y1={py0}
                x2={px0 + m.v.x * PX * vs}
                y2={py0 - m.v.y * PX * vs}
                color="reaction"
                width={3}
              />
              <MathLabel
                x={px0 + m.v.x * PX * vs + 16}
                y={py0 - m.v.y * PX * vs - 14}
                base="v"
                color="reaction"
                size={17}
              />

              {/* nuqta */}
              <circle cx={px0} cy={py0} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <circle cx={px0} cy={py0} r={2.5} fill={C.ink} />
              <MathLabel x={px0 - 20} y={py0 + 20} base="M" size={15} />

              {mode === "tabiiy" && isFinite(m.rho) && m.rho < 6 && (
                <PlainLabel x={px0 + m.n.x * m.rho * PX * 0.5 + 22} y={py0 - m.n.y * m.rho * PX * 0.5} size={13} color="result">
                  {`ρ = ${fmt(m.rho, 2)} m`}
                </PlainLabel>
              )}
            </svg>
          </SimFrame>

          {mode === "tabiiy" ? (
            <Readout
              items={[
                { key: "v", label: <>Tezlik <i>v</i></>, value: `${fmt(m.speed, 2)} m/s` },
                { key: "at", label: <><i>a</i><sub>τ</sub></>, value: `${fmt(m.at, 2)} m/s²` },
                { key: "an", label: <><i>a</i><sub>n</sub></>, value: `${fmt(m.an, 2)} m/s²` },
              ]}
            />
          ) : (
            <Readout
              items={[
                { key: "r", label: <>Radius <i>r</i></>, value: `${fmt(p.rho, 2)} m` },
                { key: "vr", label: <><i>v</i><sub>r</sub></>, value: `${fmt(p.vr, 2)} m/s` },
                { key: "vp", label: <><i>v</i><sub>φ</sub></>, value: `${fmt(p.vp, 2)} m/s` },
              ]}
            />
          )}

          <StateNote tone="reaction">
            <b>{sample.nomi}.</b> {sample.izoh}
          </StateNote>
        </div>
      </div>
    </div>
  );
}
