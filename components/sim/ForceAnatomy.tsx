"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 460;
const H = 330;
const DEG = Math.PI / 180;

/* jism — to'rtburchak blok */
const BX = 150;
const BY = 130;
const BW = 160;
const BH = 92;

type Sample = {
  id: string;
  nomi: string;
  /** qo'yilish nuqtasi, jismga nisbatan 0…1 */
  u: number;
  v: number;
  /** kuch, px (1 px = 1 N shartli) */
  fx: number;
  fy: number;
  izoh: string;
};

const SAMPLES: Sample[] = [
  {
    id: "ogirlik",
    nomi: "Og'irlik kuchi",
    u: 0.5,
    v: 0.5,
    fx: 0,
    fy: 84,
    izoh:
      "Yer tortishi. Qo'yilish nuqtasi — jismning og'irlik markazi, " +
      "yo'nalishi har doim vertikal pastga. Moduli G = mg.",
  },
  {
    id: "arqon",
    nomi: "Arqon tarangligi",
    u: 0.5,
    v: 0,
    fx: -52,
    fy: -76,
    izoh:
      "Arqon jismni o'zi bo'ylab tortadi. Qo'yilish nuqtasi — arqonning " +
      "biriktirilgan joyi, yo'nalishi arqon bo'ylab tashqariga.",
  },
  {
    id: "normal",
    nomi: "Sirt reaksiyasi",
    u: 0.5,
    v: 1,
    fx: 0,
    fy: -80,
    izoh:
      "Tayanch sirtining reaksiyasi. Qo'yilish nuqtasi — tegish joyi, " +
      "yo'nalishi sirtga perpendikulyar va jism tomon.",
  },
  {
    id: "ishqalanish",
    nomi: "Ishqalanish kuchi",
    u: 0.5,
    v: 1,
    fx: -74,
    fy: 0,
    izoh:
      "Sirt bo'ylab yo'nalgan qarshilik kuchi. U har doim jismning " +
      "sirpanishiga qarama-qarshi tomonga yo'naladi.",
  },
  {
    id: "qiya",
    nomi: "Qiya itaruvchi kuch",
    u: 0,
    v: 0.35,
    fx: 82,
    fy: 46,
    izoh:
      "Jismga qiya qo'yilgan tashqi kuch. Uni ikkita tashkil etuvchiga " +
      "yoyish mumkin, lekin o'zi bitta vektor bo'lib qoladi.",
  },
];

/**
 * Kuchning uchta elementi: moduli, yo'nalishi, qo'yilish nuqtasi.
 *
 * Talaba qo'yilish nuqtasini jism bo'ylab suradi va vektor uchini
 * buradi. Ta'sir chizig'i punktir bilan har ikki tomonga cho'ziladi —
 * bu keyingi mavzudagi "sirpanuvchi vektor" tushunchasiga tayyorlaydi.
 */
export default function ForceAnatomy() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [ax, setAx] = useState(BX + BW / 2);
  const [ay, setAy] = useState(BY + BH / 2);
  const [fx, setFx] = useState(0);
  const [fy, setFy] = useState(84);
  const [grab, setGrab] = useState<"nuqta" | "uchi">("uchi");
  const [active, setActive] = useState<string | null>("ogirlik");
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

  const move = (x: number, y: number) => {
    if (grab === "nuqta") {
      // qo'yilish nuqtasi jism chegarasida qoladi
      setAx(Math.max(BX, Math.min(BX + BW, x)));
      setAy(Math.max(BY, Math.min(BY + BH, y)));
    } else {
      setFx(Math.max(-120, Math.min(120, x - ax)));
      setFy(Math.max(-120, Math.min(120, y - ay)));
    }
    setActive(null);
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

  const apply = (s: Sample) => {
    setAx(BX + s.u * BW);
    setAy(BY + s.v * BH);
    setFx(s.fx);
    setFy(s.fy);
    setActive(s.id);
  };

  const F = Math.hypot(fx, fy);
  const theta = (Math.atan2(-fy, fx) / DEG + 360) % 360;

  const len = F || 1;
  const ux = fx / len;
  const uy = fy / len;
  const sample = SAMPLES.find((s) => s.id === active);

  const hx = grab === "nuqta" ? ax : ax + fx;
  const hy = grab === "nuqta" ? ay : ay + fy;

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Kuch namunalari</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="btn"
                aria-pressed={active === s.id}
                onClick={() => apply(s)}
              >
                {s.nomi}
              </button>
            ))}
          </div>
          <p className="drag-tip">
            Oq doirani torting: qo&apos;yilish nuqtasini surish yoki vektor
            uchini burish
          </p>
        </div>

        <div>
          <SimFrame
            caption="Kuchning uchta elementi"
            note="Modul · yo'nalish · qo'yilish nuqtasi"
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={grab === "nuqta"}
                  onClick={() => setGrab("nuqta")}
                >
                  Qo&apos;yilish nuqtasi
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={grab === "uchi"}
                  onClick={() => setGrab("uchi")}
                >
                  Yo&apos;nalish va modul
                </button>
              </div>
            }
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              {...handlers}
              style={{ touchAction: "none" }}
              role="img"
              aria-label="Kuch vektori va uning elementlari"
            >
              <Paper id={uid} w={W} h={H} />

              {/* jism */}
              <rect
                x={BX}
                y={BY}
                width={BW}
                height={BH}
                fill="#fff"
                stroke={C.ink}
                strokeWidth={2}
              />
              <PlainLabel x={BX + 34} y={BY + 16} size={13} color="ink">
                jism
              </PlainLabel>

              {/* ta'sir chizig'i */}
              {F > 4 && (
                <line
                  x1={ax - ux * 260}
                  y1={ay - uy * 260}
                  x2={ax + ux * 260}
                  y2={ay + uy * 260}
                  stroke={C.ink40}
                  strokeWidth={1.2}
                  strokeDasharray="6 5"
                />
              )}

              {/* kuch vektori */}
              {F > 4 && (
                <>
                  <Arrow
                    svgId={uid}
                    x1={ax}
                    y1={ay}
                    x2={ax + fx}
                    y2={ay + fy}
                    color="force"
                    width={3}
                  />
                  <MathLabel
                    x={ax + fx * 0.55 - uy * 24}
                    y={ay + fy * 0.55 + ux * 24}
                    base="F"
                    color="force"
                    size={18}
                  />
                </>
              )}

              {/* qo'yilish nuqtasi */}
              <circle cx={ax} cy={ay} r={5} fill={C.ink} />
              <MathLabel x={ax - 20} y={ay - 16} base="A" size={15} />

              {/* izohlar */}
              {F > 4 && (
                <PlainLabel
                  x={ax + ux * 250}
                  y={ay + uy * 250}
                  size={13}
                  color="ink"
                >
                  ta&apos;sir chizig&apos;i
                </PlainLabel>
              )}

              {/* tutqich */}
              <circle
                cx={hx}
                cy={hy}
                r={20}
                fill={C.ink}
                fillOpacity={dragging ? 0.1 : 0.04}
                style={{ cursor: "grab" }}
              />
              <circle
                cx={hx}
                cy={hy}
                r={11}
                fill="#fff"
                stroke={C.ink}
                strokeWidth={2}
                style={{ cursor: "grab" }}
              />
              <path
                d={`M${hx - 4} ${hy} h8 M${hx} ${hy - 4} v8`}
                stroke={C.ink60}
                strokeWidth={1.6}
              />
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "m", label: <>Modul <i>F</i></>, value: `${fmt(F, 0)} N` },
              { key: "t", label: <>Burchak <i>θ</i></>, value: `${fmt(theta, 0)}°` },
              {
                key: "a",
                label: "Qo'yilish nuqtasi",
                value: `A (${fmt((ax - BX) / 40, 1)}; ${fmt((BY + BH - ay) / 40, 1)})`,
              },
            ]}
          />

          {sample ? (
            <StateNote tone="reaction">
              <b>{sample.nomi}.</b> {sample.izoh}
            </StateNote>
          ) : (
            <StateNote tone="reaction">
              <b>Kuch — vektor kattalik.</b> Uni to&apos;liq aniqlash uchun
              uchta narsa kerak: <b>moduli</b> (vektor uzunligi),{" "}
              <b>yo&apos;nalishi</b> (o&apos;q burchagi) va{" "}
              <b>qo&apos;yilish nuqtasi</b> ($A$). Punktir chiziq —{" "}
              <b>ta&apos;sir chizig&apos;i</b>: qo&apos;yilish nuqtasidan
              yo&apos;nalish bo&apos;ylab o&apos;tuvchi to&apos;g&apos;ri
              chiziq. Keyingi mavzuda kuchni aynan shu chiziq bo&apos;ylab
              ko&apos;chirish mumkinligini ko&apos;ramiz.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
