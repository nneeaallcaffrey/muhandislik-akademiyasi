"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 480;
const H = 340;
const DEG = Math.PI / 180;
const OX = 110;
const OY = 200;
const PX = 62; // 62 px = 1 m

const R = 0.85;   // krivoship uzunligi, m
const L = 2.4;    // shatun uzunligi, m

type Mode = "tezlik" | "tezlanish";

/** Mexanizm holati vaqtga bog'liq */
function state(phi: number) {
  const a = { x: R * Math.cos(phi), y: R * Math.sin(phi) };
  const under = Math.max(L * L - a.y * a.y, 1e-9);
  const bx = a.x + Math.sqrt(under);
  return { a, b: { x: bx, y: 0 } };
}

/**
 * Krivoship-polzun mexanizmi.
 *
 * Tezliklar oniy markazi geometrik yo'l bilan topiladi: A nuqtada
 * tezlikka perpendikulyar chiziq (ya'ni OA davomi) va B nuqtada
 * vertikal chiziqning kesishmasi.
 */
export default function MechanismAnimator({
  initial = "tezlik",
}: {
  initial?: Mode;
}) {
  const uid = useId().replace(/:/g, "");
  const [mode, setMode] = useState<Mode>(initial);
  const [phiDeg, setPhiDeg] = useState(52);
  const [omega, setOmega] = useState(2);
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
      setPhiDeg((p) => (p + omega * dt * 57.3) % 360);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, omega]);

  const phi = phiDeg * DEG;
  const { a, b } = state(phi);

  /* ---------- tezliklar: sonli differensiallash ---------- */
  const h = 1e-4;
  const s1 = state(phi - omega * h);
  const s2 = state(phi + omega * h);
  const vA = {
    x: (s2.a.x - s1.a.x) / (2 * h),
    y: (s2.a.y - s1.a.y) / (2 * h),
  };
  const vB = { x: (s2.b.x - s1.b.x) / (2 * h), y: 0 };

  const s0 = state(phi - omega * h);
  const sp = state(phi + omega * h);
  const aA = {
    x: (sp.a.x - 2 * a.x + s0.a.x) / (h * h),
    y: (sp.a.y - 2 * a.y + s0.a.y) / (h * h),
  };
  const aB = { x: (sp.b.x - 2 * b.x + s0.b.x) / (h * h), y: 0 };

  /* ---------- tezliklar oniy markazi ----------
     A da tezlikka perpendikulyar — bu OA chizig'i.
     B da tezlikka perpendikulyar — vertikal chiziq x = b.x.     */
  let P: { x: number; y: number } | null = null;
  if (Math.abs(Math.cos(phi)) > 1e-6) {
    const k = Math.tan(phi); // OA chizig'i: y = k x
    P = { x: b.x, y: k * b.x };
  }

  const omegaAB =
    P && Math.hypot(a.x - P.x, a.y - P.y) > 1e-6
      ? Math.hypot(vA.x, vA.y) / Math.hypot(a.x - P.x, a.y - P.y)
      : 0;

  /* ---------- ekran ---------- */
  const sx = (x: number) => OX + x * PX;
  const sy = (y: number) => OY - y * PX;

  const vs = 26;
  const as = 7;

  const showP = P !== null && Math.abs(P.y) < 3.2 && P.x < 5;

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Parametrlar</h5>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Krivoship burchagi <i>φ</i>
              </span>
              <span className="val">{fmt(phiDeg, 0)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={phiDeg}
              aria-label="Krivoship burchagi"
              onChange={(e) => {
                setPlaying(false);
                setPhiDeg(Number(e.target.value));
              }}
            />
          </div>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Burchak tezligi <i>ω</i>
              </span>
              <span className="val">{fmt(omega, 1)} rad/s</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4}
              step={0.1}
              value={omega}
              aria-label="Krivoship burchak tezligi"
              onChange={(e) => setOmega(Number(e.target.value))}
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

          <div className="presets">
            <p>Xarakterli holatlar</p>
            <button type="button" className="btn" aria-pressed={phiDeg === 0} onClick={() => { setPlaying(false); setPhiDeg(0); }}>
              O&apos;lik nuqta — 0°
            </button>
            <button type="button" className="btn" aria-pressed={phiDeg === 90} onClick={() => { setPlaying(false); setPhiDeg(90); }}>
              Krivoship tik — 90°
            </button>
            <button type="button" className="btn" aria-pressed={phiDeg === 180} onClick={() => { setPlaying(false); setPhiDeg(180); }}>
              O&apos;lik nuqta — 180°
            </button>
          </div>
        </div>

        <div>
          <SimFrame
            caption="Krivoship-polzun mexanizmi"
            note={mode === "tezlik" ? "Yashil — tezliklar oniy markazi" : "Qizil — tezlanish vektorlari"}
            toolbar={
              <div className="seg">
                <button type="button" className="seg-btn" aria-pressed={mode === "tezlik"} onClick={() => setMode("tezlik")}>
                  Tezliklar
                </button>
                <button type="button" className="seg-btn" aria-pressed={mode === "tezlanish"} onClick={() => setMode("tezlanish")}>
                  Tezlanishlar
                </button>
              </div>
            }
          >
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Krivoship-polzun mexanizmi va oniy markaz">
              <Paper id={uid} w={W} h={H} />

              {/* yo'naltiruvchi */}
              <line x1={OX - 30} y1={OY} x2={W - 20} y2={OY} stroke={C.grid} strokeWidth={1.2} strokeDasharray="5 4" />
              <line x1={sx(0.9)} y1={OY + 26} x2={W - 24} y2={OY + 26} stroke={C.ink} strokeWidth={2.2} />
              {Array.from({ length: 16 }, (_, i) => (
                <line key={i} x1={sx(1) + i * 15} y1={OY + 26} x2={sx(1) - 7 + i * 15} y2={OY + 34} stroke={C.ink40} strokeWidth={1} />
              ))}

              {/* krivoship aylanasi */}
              <circle cx={OX} cy={OY} r={R * PX} fill="none" stroke={C.grid} strokeWidth={1} strokeDasharray="4 4" />

              {/* oniy markaz chiziqlari */}
              {mode === "tezlik" && showP && P && (
                <>
                  <line x1={sx(a.x)} y1={sy(a.y)} x2={sx(P.x)} y2={sy(P.y)} stroke={C.result} strokeWidth={1.3} strokeDasharray="5 4" />
                  <line x1={sx(b.x)} y1={sy(b.y)} x2={sx(P.x)} y2={sy(P.y)} stroke={C.result} strokeWidth={1.3} strokeDasharray="5 4" />
                </>
              )}

              {/* krivoship va shatun */}
              <line x1={OX} y1={OY} x2={sx(a.x)} y2={sy(a.y)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <line x1={sx(a.x)} y1={sy(a.y)} x2={sx(b.x)} y2={sy(b.y)} stroke={C.ink60} strokeWidth={4} strokeLinecap="round" />

              {/* polzun */}
              <rect x={sx(b.x) - 24} y={OY - 16} width={48} height={32} fill="#fff" stroke={C.ink} strokeWidth={2} />

              {/* vektorlar */}
              {mode === "tezlik" ? (
                <>
                  <Arrow svgId={uid} x1={sx(a.x)} y1={sy(a.y)} x2={sx(a.x) + vA.x * vs} y2={sy(a.y) - vA.y * vs} color="reaction" width={2.8} />
                  <MathLabel x={sx(a.x) + vA.x * vs + 16} y={sy(a.y) - vA.y * vs - 12} base="v" sub="A" color="reaction" size={16} />

                  <Arrow svgId={uid} x1={sx(b.x)} y1={sy(b.y)} x2={sx(b.x) + vB.x * vs} y2={sy(b.y)} color="reaction" width={2.8} />
                  <MathLabel x={sx(b.x) + vB.x * vs + 14} y={sy(b.y) - 24} base="v" sub="B" color="reaction" size={16} />
                </>
              ) : (
                <>
                  <Arrow svgId={uid} x1={sx(a.x)} y1={sy(a.y)} x2={sx(a.x) + aA.x * as} y2={sy(a.y) - aA.y * as} color="force" width={2.8} />
                  <MathLabel x={sx(a.x) + aA.x * as + 16} y={sy(a.y) - aA.y * as - 12} base="a" sub="A" color="force" size={16} />

                  <Arrow svgId={uid} x1={sx(b.x)} y1={sy(b.y)} x2={sx(b.x) + aB.x * as} y2={sy(b.y)} color="force" width={2.8} />
                  <MathLabel x={sx(b.x) + aB.x * as + 14} y={sy(b.y) - 24} base="a" sub="B" color="force" size={16} />
                </>
              )}

              {/* nuqtalar */}
              <circle cx={OX} cy={OY} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <MathLabel x={OX - 20} y={OY + 22} base="O" size={15} />
              <circle cx={sx(a.x)} cy={sy(a.y)} r={5.5} fill="#fff" stroke={C.ink} strokeWidth={2.2} />
              <MathLabel x={sx(a.x) - 18} y={sy(a.y) - 16} base="A" size={15} />
              <circle cx={sx(b.x)} cy={sy(b.y)} r={5.5} fill="#fff" stroke={C.ink} strokeWidth={2.2} />
              <MathLabel x={sx(b.x) + 4} y={sy(b.y) + 34} base="B" size={15} />

              {/* oniy markaz */}
              {mode === "tezlik" && showP && P && (
                <>
                  <circle cx={sx(P.x)} cy={sy(P.y)} r={8} fill="#fff" stroke={C.result} strokeWidth={2.6} />
                  <circle cx={sx(P.x)} cy={sy(P.y)} r={3} fill={C.result} />
                  <MathLabel x={sx(P.x) + 22} y={sy(P.y) - 14} base="P" color="result" size={16} />
                </>
              )}
              {mode === "tezlik" && !showP && (
                <PlainLabel x={W / 2} y={40} size={14} color="result">
                  oniy markaz cheksizlikda — shatun ilgarilanma harakatda
                </PlainLabel>
              )}
            </svg>
          </SimFrame>

          {mode === "tezlik" ? (
            <Readout
              items={[
                { key: "va", label: <>Tezlik <i>v</i><sub>A</sub></>, value: `${fmt(Math.hypot(vA.x, vA.y), 2)} m/s` },
                { key: "vb", label: <>Tezlik <i>v</i><sub>B</sub></>, value: `${fmt(Math.abs(vB.x), 2)} m/s` },
                { key: "w", label: <>Shatun <i>ω</i><sub>AB</sub></>, value: `${fmt(omegaAB, 2)} rad/s` },
              ]}
            />
          ) : (
            <Readout
              items={[
                { key: "aa", label: <>Tezlanish <i>a</i><sub>A</sub></>, value: `${fmt(Math.hypot(aA.x, aA.y), 2)} m/s²` },
                { key: "ab", label: <>Tezlanish <i>a</i><sub>B</sub></>, value: `${fmt(Math.abs(aB.x), 2)} m/s²` },
                { key: "an", label: <>Markazga intilma <i>ω</i>²<i>R</i></>, value: `${fmt(omega * omega * R, 2)} m/s²` },
              ]}
            />
          )}

          {mode === "tezlik" ? (
            <StateNote tone={showP ? "result" : "reaction"}>
              {showP ? (
                <>
                  <b>Tezliklar oniy markazi.</b> <i>P</i> nuqta — <i>A</i> va{" "}
                  <i>B</i> dagi tezliklarga o&apos;tkazilgan
                  perpendikulyarlarning kesishmasi. Shu lahzada shatunning
                  har bir nuqtasi <i>P</i> atrofida aylanayotgandek
                  harakatlanadi, tezlik esa <i>P</i> gacha bo&apos;lgan
                  masofaga proportsional bo&apos;ladi.
                </>
              ) : (
                <>
                  <b>Oniy markaz cheksizlikda.</b> Krivoship o&apos;lik
                  nuqtada: <i>A</i> va <i>B</i> nuqtalarning tezliklari
                  parallel bo&apos;lib qoldi. Bu lahzada shatun
                  ilgarilanma harakat qiladi va <i>ω</i><sub>AB</sub> = 0.
                </>
              )}
            </StateNote>
          ) : (
            <StateNote tone="force">
              <b>Tezlanishlar tezliklardan mustaqil taqsimlanadi.</b>{" "}
              Krivoship tekis aylanganda <i>A</i> nuqtaning tezlanishi doim
              markazga yo&apos;nalgan va moduli <i>ω</i>²<i>R</i> ga teng.
              Polzun tezlanishi esa o&apos;lik nuqtalarda maksimal
              bo&apos;ladi — aynan shu joyda porshen yo&apos;nalishini
              o&apos;zgartiradi.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
