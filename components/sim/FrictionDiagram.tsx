"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C, AngleArc } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 470;
const H = 320;
const DEG = Math.PI / 180;
const OX = 70;   // qiyalik boshi
const OY = 250;

const MATERIALS = [
  { id: "polat", nomi: "Po'lat — po'lat", f: 0.15 },
  { id: "yogoch", nomi: "Yog'och — yog'och", f: 0.35 },
  { id: "rezina", nomi: "Rezina — asfalt", f: 0.7 },
  { id: "muz", nomi: "Po'lat — muz", f: 0.03 },
];

/**
 * Qiya tekislikdagi ishqalanish.
 *
 * Qiyalik burchagini o'zgartirganda talab etiladigan ishqalanish kuchi
 * va uning chegaraviy qiymati taqqoslanadi. Burchak ishqalanish
 * burchagidan oshganda jism sirpana boshlaydi.
 */
export default function FrictionDiagram() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const G = 80;
  const [alpha, setAlpha] = useState(14);
  const [mat, setMat] = useState(MATERIALS[1]);
  const [dragging, setDragging] = useState(false);

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      (e.target as Element).setPointerCapture?.(e.pointerId);
      setDragging(true);
      apply(e);
    },
    onPointerMove: (e: PointerEvent) => {
      if (dragging) apply(e);
    },
    onPointerUp: () => setDragging(false),
    onPointerCancel: () => setDragging(false),
  };

  function apply(e: PointerEvent) {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    const a = Math.atan2(OY - y, x - OX) / DEG;
    setAlpha(Math.max(0, Math.min(45, a)));
  }

  /* ---------- fizika ---------- */
  const N = G * Math.cos(alpha * DEG);          // normal reaksiya
  const Fneed = G * Math.sin(alpha * DEG);      // talab etiladigan ishqalanish
  const Fmax = mat.f * N;                       // chegaraviy ishqalanish
  const phi = Math.atan(mat.f) / DEG;           // ishqalanish burchagi
  const sliding = alpha > phi + 0.2;

  /* ---------- geometriya ---------- */
  const c = Math.cos(alpha * DEG);
  const s = Math.sin(alpha * DEG);
  const D = 210;                                // qiyalik uzunligi
  const ex = OX + D * c;
  const ey = OY - D * s;

  const bd = 132;                               // blok markazining masofasi
  const bx = OX + bd * c;
  const by = OY - bd * s;

  // sirt bo'ylab yuqoriga birlik vektor
  const tx = c;
  const ty = -s;
  // normal
  const nx = s;
  const ny = c;

  const sc = 0.6;

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Materiallar jufti</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {MATERIALS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="btn"
                aria-pressed={mat.id === m.id}
                onClick={() => setMat(m)}
              >
                {m.nomi}
                <span style={{ float: "right", opacity: 0.55 }}>
                  f = {m.f}
                </span>
              </button>
            ))}
          </div>

          <div className="fld" style={{ marginTop: 18 }}>
            <div className="lab">
              <span className="nm">
                Qiyalik <i>α</i>
              </span>
              <span className="val">{fmt(alpha, 0)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={45}
              step={1}
              value={alpha}
              aria-label="Qiyalik burchagi, gradus"
              onChange={(e) => setAlpha(Number(e.target.value))}
            />
          </div>

          <p className="drag-tip">
            Qiyalik uchini torting yoki slayderdan foydalaning
          </p>
        </div>

        <div>
          <SimFrame
            caption="Qiya tekislikdagi jism"
            note="Qiyalikni oshiring — jism qachon sirpanishini toping"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              {...handlers}
              style={{ touchAction: "none" }}
              role="img"
              aria-label="Qiya tekislikdagi ishqalanish"
            >
              <Paper id={uid} w={W} h={H} />

              {/* gorizontal yordamchi */}
              <line x1={OX} y1={OY} x2={OX + D + 20} y2={OY} stroke={C.grid} strokeWidth={1.2} strokeDasharray="4 3" />

              {/* qiyalik */}
              <line x1={OX} y1={OY} x2={ex} y2={ey} stroke={C.ink} strokeWidth={2.5} />
              {Array.from({ length: 15 }, (_, i) => {
                const t = 14 + i * 14;
                const px = OX + t * c;
                const py = OY - t * s;
                return (
                  <line key={i} x1={px} y1={py} x2={px - 5 + 5 * s} y2={py + 9} stroke={C.ink40} strokeWidth={1} />
                );
              })}

              <AngleArc cx={OX} cy={OY} radius={46} from={0} to={alpha} />
              <MathLabel x={OX + 66 * Math.cos((alpha / 2) * DEG)} y={OY - 66 * Math.sin((alpha / 2) * DEG)} base="α" color="reaction" />

              {/* blok */}
              <g transform={`rotate(${-alpha} ${bx} ${by})`}>
                <rect x={bx - 34} y={by - 40} width={68} height={40} fill="#fff" stroke={C.ink} strokeWidth={2} />
              </g>

              {/* og'irlik */}
              <Arrow svgId={uid} x1={bx} y1={by} x2={bx} y2={by + G * sc} color="force" width={2.8} />
              <MathLabel x={bx + 20} y={by + G * sc * 0.6} base="G" color="force" />

              {/* normal reaksiya */}
              <Arrow
                svgId={uid}
                x1={bx}
                y1={by}
                x2={bx + nx * N * sc}
                y2={by - ny * N * sc}
                color="reaction"
                width={2.8}
              />
              <MathLabel x={bx + nx * N * sc - 22} y={by - ny * N * sc - 6} base="N" color="reaction" />

              {/* ishqalanish kuchi — sirt bo'ylab yuqoriga */}
              {Fneed > 1 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={bx}
                    y1={by}
                    x2={bx + tx * Math.min(Fneed, Fmax) * sc}
                    y2={by + ty * Math.min(Fneed, Fmax) * sc}
                    color={sliding ? "force" : "result"}
                    width={2.8}
                  />
                  <MathLabel
                    x={bx + tx * Math.min(Fneed, Fmax) * sc + 6}
                    y={by + ty * Math.min(Fneed, Fmax) * sc + 24}
                    base="F"
                    sub="ishq"
                    color={sliding ? "force" : "result"}
                    size={15}
                  />
                </>
              )}

              {sliding && (
                <PlainLabel x={bx + 90} y={by - 46} size={14} color="force">
                  sirpanmoqda
                </PlainLabel>
              )}

              {/* tutqich */}
              <circle cx={ex} cy={ey} r={20} fill={C.ink} fillOpacity={dragging ? 0.1 : 0.05} style={{ cursor: "grab" }} />
              <circle cx={ex} cy={ey} r={11} fill="#fff" stroke={C.ink} strokeWidth={2} style={{ cursor: "grab" }} />
              <path d={`M${ex - 4} ${ey} h8 M${ex} ${ey - 4} v8`} stroke={C.ink60} strokeWidth={1.6} />
            </svg>
          </SimFrame>

          <Readout
            items={[
              {
                key: "need",
                label: "Talab etiladi",
                value: `${fmt(Fneed)} N`,
              },
              {
                key: "max",
                label: <>Chegaraviy <i>fN</i></>,
                value: `${fmt(Fmax)} N`,
              },
              {
                key: "phi",
                label: <>Ishqalanish burchagi <i>φ</i></>,
                value: `${fmt(phi, 1)}°`,
              },
            ]}
          />

          {sliding ? (
            <StateNote tone="force">
              <b>Jism sirpanmoqda.</b> Qiyalik ishqalanish burchagidan
              oshdi: <i>α</i> = {fmt(alpha, 0)}° &gt; <i>φ</i> ={" "}
              {fmt(phi, 1)}°. Talab etiladigan ushlab turuvchi kuch{" "}
              {fmt(Fneed)} N, sirt esa faqat {fmt(Fmax)} N bera oladi —
              yetishmagan qism jismni harakatga keltiradi.
            </StateNote>
          ) : (
            <StateNote tone="result">
              <b>Jism muvozanatda.</b> Ishqalanish kuchi o&apos;zi kerakli
              qiymatga moslashadi: hozir u {fmt(Fneed)} N, chegara esa{" "}
              {fmt(Fmax)} N. Kulon qonuni tengsizlik ko&apos;rinishida
              yoziladi: <i>F</i> ≤ <i>f</i> · <i>N</i> — ishqalanish
              kuchi chegaragacha o&apos;sishi mumkin, undan ortiq emas.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
