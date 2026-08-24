"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 460;
const H = 360;
const CX = 230;
const CY = 180;
const PX = 46;   // 46 px = 1 m
const RMAX = 2.7;

type Frame = "qozgalmas" | "aylanuvchi";

/**
 * Koriolis tezlanishi.
 *
 * Aylanuvchi diskning radial yo'lakchasida nuqta tekis siljiydi.
 * Qo'zg'almas kuzatuvchi spiral ko'radi, disk bilan aylanuvchi
 * kuzatuvchi esa to'g'ri chiziq. Aynan shu farq Koriolis
 * tezlanishini keltirib chiqaradi.
 */
export default function CoriolisDiagram() {
  const uid = useId().replace(/:/g, "");
  const [frame, setFrame] = useState<Frame>("qozgalmas");
  const [omega, setOmega] = useState(1.1);
  const [vr, setVr] = useState(0.55);
  const [t, setT] = useState(2.6);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number | null>(null);

  const tMax = RMAX / vr;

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
      setT((p) => (p + dt > tMax ? 0 : p + dt));
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, tMax]);

  /* ---------- kinematika ---------- */
  const r = Math.min(vr * t, RMAX);
  const phi = omega * t;

  // qo'zg'almas sistemadagi holat
  const px = CX + r * PX * Math.cos(phi);
  const py = CY - r * PX * Math.sin(phi);

  // aylanuvchi sistemada yo'lakcha gorizontal
  const qx = CX + r * PX;
  const qy = CY;

  const ve = omega * r;              // ko'chirma tezlik
  const va = Math.hypot(vr, ve);     // absolyut tezlik
  const ac = 2 * omega * vr;         // Koriolis tezlanishi

  const showX = frame === "qozgalmas" ? px : qx;
  const showY = frame === "qozgalmas" ? py : qy;
  const ang = frame === "qozgalmas" ? phi : 0;

  // birlik vektorlar
  const er = { x: Math.cos(ang), y: -Math.sin(ang) };        // radial
  const ep = { x: -Math.sin(ang), y: -Math.cos(ang) };       // transversal

  const vs = 42;
  const as = 22;

  /* ---------- iz ---------- */
  const trace: string[] = [];
  const N = 160;
  for (let i = 0; i <= N; i++) {
    const tt = (i / N) * t;
    const rr = vr * tt;
    if (frame === "qozgalmas") {
      const ff = omega * tt;
      trace.push(
        `${i === 0 ? "M" : "L"}${(CX + rr * PX * Math.cos(ff)).toFixed(1)} ${(
          CY -
          rr * PX * Math.sin(ff)
        ).toFixed(1)}`
      );
    } else {
      trace.push(`${i === 0 ? "M" : "L"}${(CX + rr * PX).toFixed(1)} ${CY}`);
    }
  }

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Parametrlar</h5>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Disk tezligi <i>ω</i>
              </span>
              <span className="val">{fmt(omega, 1)} rad/s</span>
            </div>
            <input
              type="range"
              min={0}
              max={2.5}
              step={0.1}
              value={omega}
              aria-label="Disk burchak tezligi"
              onChange={(e) => setOmega(Number(e.target.value))}
            />
          </div>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Nisbiy tezlik <i>v</i>
                <sub>r</sub>
              </span>
              <span className="val">{fmt(vr, 2)} m/s</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={vr}
              aria-label="Nisbiy tezlik"
              onChange={(e) => setVr(Number(e.target.value))}
            />
          </div>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Vaqt <i>t</i>
              </span>
              <span className="val">{fmt(t, 2)} s</span>
            </div>
            <input
              type="range"
              min={0}
              max={tMax}
              step={0.02}
              value={Math.min(t, tMax)}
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
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? "To'xtatish" : "Harakatni boshlash"}
          </button>

          <p className="drag-tip">
            <i>ω</i> = 0 qilib ko&apos;ring — Koriolis tezlanishi
            yo&apos;qoladi
          </p>
        </div>

        <div>
          <SimFrame
            caption="Murakkab harakat"
            note="Ko'k — tezliklar, qizil — Koriolis tezlanishi"
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={frame === "qozgalmas"}
                  onClick={() => setFrame("qozgalmas")}
                >
                  Qo&apos;zg&apos;almas kuzatuvchi
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={frame === "aylanuvchi"}
                  onClick={() => setFrame("aylanuvchi")}
                >
                  Disk bilan aylanuvchi
                </button>
              </div>
            }
          >
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Koriolis tezlanishi">
              <Paper id={uid} w={W} h={H} />

              {/* disk */}
              <circle cx={CX} cy={CY} r={RMAX * PX + 14} fill={C.reaction} fillOpacity={0.06} stroke={C.ink40} strokeWidth={1.6} />

              {/* yo'lakcha */}
              <line
                x1={CX}
                y1={CY}
                x2={CX + (RMAX * PX + 10) * Math.cos(ang)}
                y2={CY - (RMAX * PX + 10) * Math.sin(ang)}
                stroke={C.ink}
                strokeWidth={7}
                strokeOpacity={0.16}
                strokeLinecap="round"
              />
              <line
                x1={CX}
                y1={CY}
                x2={CX + (RMAX * PX + 10) * Math.cos(ang)}
                y2={CY - (RMAX * PX + 10) * Math.sin(ang)}
                stroke={C.ink60}
                strokeWidth={1.4}
                strokeDasharray="5 4"
              />

              {/* iz */}
              <path d={trace.join(" ")} fill="none" stroke={C.result} strokeWidth={2} />

              {/* aylanish belgisi */}
              {frame === "qozgalmas" && omega > 0.05 && (
                <>
                  <path
                    d={`M${CX + 34} ${CY} A34 34 0 1 0 ${CX} ${CY - 34}`}
                    fill="none"
                    stroke={C.reaction}
                    strokeWidth={2}
                    markerEnd={`url(#${uid}-arrow-reaction)`}
                  />
                  <MathLabel x={CX - 44} y={CY + 30} base="ω" color="reaction" size={16} />
                </>
              )}

              {/* tezliklar */}
              {vr > 0.01 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={showX}
                    y1={showY}
                    x2={showX + er.x * vr * vs}
                    y2={showY + er.y * vr * vs}
                    color="reaction"
                    width={2.6}
                  />
                  <MathLabel
                    x={showX + er.x * vr * vs + ep.x * 20}
                    y={showY + er.y * vr * vs + ep.y * 20}
                    base="v"
                    sub="r"
                    color="reaction"
                    size={15}
                  />
                </>
              )}

              {ve > 0.02 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={showX}
                    y1={showY}
                    x2={showX + ep.x * ve * vs}
                    y2={showY + ep.y * ve * vs}
                    color="reaction"
                    width={2.6}
                    opacity={0.6}
                  />
                  <MathLabel
                    x={showX + ep.x * ve * vs + er.x * 20}
                    y={showY + ep.y * ve * vs + er.y * 20}
                    base="v"
                    sub="e"
                    color="reaction"
                    size={15}
                  />
                </>
              )}

              {/* absolyut tezlik */}
              {frame === "qozgalmas" && va > 0.02 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={showX}
                    y1={showY}
                    x2={showX + (er.x * vr + ep.x * ve) * vs}
                    y2={showY + (er.y * vr + ep.y * ve) * vs}
                    color="result"
                    width={2.8}
                    dashed
                  />
                  <MathLabel
                    x={showX + (er.x * vr + ep.x * ve) * vs * 1.14}
                    y={showY + (er.y * vr + ep.y * ve) * vs * 1.14}
                    base="v"
                    sub="a"
                    color="result"
                    size={16}
                  />
                </>
              )}

              {/* Koriolis tezlanishi — nisbiy tezlikka perpendikulyar */}
              {ac > 0.03 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={showX}
                    y1={showY}
                    x2={showX + ep.x * ac * as}
                    y2={showY + ep.y * ac * as}
                    color="force"
                    width={3}
                  />
                  <MathLabel
                    x={showX + ep.x * ac * as - er.x * 22}
                    y={showY + ep.y * ac * as - er.y * 22}
                    base="a"
                    sub="c"
                    color="force"
                    size={16}
                  />
                </>
              )}

              {/* nuqta va markaz */}
              <circle cx={showX} cy={showY} r={7} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <circle cx={showX} cy={showY} r={3} fill={C.ink} />
              <circle cx={CX} cy={CY} r={5} fill="#fff" stroke={C.ink} strokeWidth={2.2} />
              <MathLabel x={CX - 20} y={CY + 20} base="O" size={15} />

              {omega < 0.05 && (
                <PlainLabel x={W / 2} y={36} size={14} color="force">
                  disk aylanmayapti — Koriolis tezlanishi yo&apos;q
                </PlainLabel>
              )}
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "vr", label: <>Nisbiy <i>v</i><sub>r</sub></>, value: `${fmt(vr, 2)} m/s` },
              { key: "ve", label: <>Ko&apos;chirma <i>v</i><sub>e</sub></>, value: `${fmt(ve, 2)} m/s` },
              { key: "ac", label: <>Koriolis <i>a</i><sub>c</sub></>, value: `${fmt(ac, 2)} m/s²` },
            ]}
          />

          {frame === "qozgalmas" ? (
            <StateNote tone="result">
              <b>Qo&apos;zg&apos;almas kuzatuvchi spiral ko&apos;radi.</b>{" "}
              Nuqta bir vaqtda ham markazdan uzoqlashmoqda, ham disk bilan
              birga burilmoqda. Absolyut tezlik ikkita tashkil etuvchining
              yig&apos;indisi: <i>v</i><sub>a</sub> = <i>v</i><sub>r</sub> +{" "}
              <i>v</i><sub>e</sub>.
            </StateNote>
          ) : (
            <StateNote tone="reaction">
              <b>Disk bilan aylanuvchi kuzatuvchi to&apos;g&apos;ri chiziq
              ko&apos;radi.</b> Uning uchun nuqta oddiy tekis harakat qiladi.
              Lekin bu sanoq sistemasi aylanayotgani uchun unda qo&apos;shimcha
              tezlanish paydo bo&apos;ladi — Koriolis tezlanishi{" "}
              <i>a</i><sub>c</sub> = 2<i>ω</i><i>v</i><sub>r</sub>, u nisbiy
              tezlikka perpendikulyar.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
