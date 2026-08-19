"use client";

import { useId, useState } from "react";
import { DEG, twoRopes, fmt } from "@/lib/physics/statics";
import ParamPanel, {
  Readout,
  StateNote,
  SimFrame,
  type Field,
} from "./ParamPanel";
import { Paper, Arrow, MathLabel, PlainLabel, AngleArc, C } from "./svg";
import PlotXY from "./PlotXY";

const W = 460;
const H = 330;

const PRESETS = [
  { id: "sim", label: "Simmetrik — 45° / 45°", load: 80, a1: 45, a2: 45 },
  { id: "gor", label: "Gorizontalga yaqin — 10°", load: 80, a1: 10, a2: 10 },
  { id: "tik", label: "Tik holat — 80°", load: 80, a1: 80, a2: 80 },
  { id: "nosim", label: "Nosimmetrik — 25° / 65°", load: 80, a1: 25, a2: 65 },
];

/**
 * Erkin jism diagrammasi: ikkita arqonga osilgan yuk.
 *
 * Chizma o'ng tomondagi grafik bilan birga yangilanadi — talaba
 * geometriyaning o'zgarishi va taranglikning o'sishini bir vaqtda ko'radi.
 */
export default function FreeBodyDiagram({
  initialLoad = 80,
  initialAlpha1 = 45,
  initialAlpha2 = 45,
  showPlot = true,
}: {
  initialLoad?: number;
  initialAlpha1?: number;
  initialAlpha2?: number;
  showPlot?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const [load, setLoad] = useState(initialLoad);
  const [a1, setA1] = useState(initialAlpha1);
  const [a2, setA2] = useState(initialAlpha2);
  const [active, setActive] = useState<string | null>("sim");

  const { t1, t2, ratio } = twoRopes({ load, alpha1: a1, alpha2: a2 });

  const fields: Field[] = [
    {
      id: "G",
      label: (
        <>
          Yuk <i>G</i>
        </>
      ),
      value: load,
      min: 10,
      max: 200,
      step: 5,
      display: `${load} N`,
      aria: "Yuk og'irligi, nyuton",
      swatch: C.force,
      onChange: (v) => {
        setLoad(v);
        setActive(null);
      },
    },
    {
      id: "a1",
      label: (
        <>
          Burchak <i>α</i>
          <sub>1</sub>
        </>
      ),
      value: a1,
      min: 5,
      max: 85,
      display: `${a1}°`,
      aria: "Chap arqonning burchagi, gradus",
      swatch: C.reaction,
      onChange: (v) => {
        setA1(v);
        setActive(null);
      },
    },
    {
      id: "a2",
      label: (
        <>
          Burchak <i>α</i>
          <sub>2</sub>
        </>
      ),
      value: a2,
      min: 5,
      max: 85,
      display: `${a2}°`,
      aria: "O'ng arqonning burchagi, gradus",
      swatch: C.reaction,
      onChange: (v) => {
        setA2(v);
        setActive(null);
      },
    },
  ];

  /* ---------- geometriya ---------- */
  const H0 = 136;
  let dxL = H0 / Math.tan(a1 * DEG);
  let dxR = H0 / Math.tan(a2 * DEG);
  const sc = Math.min(1, 166 / Math.max(dxL, dxR, 1));
  const height = H0 * sc;
  dxL *= sc;
  dxR *= sc;

  const ceil = 44;
  const ny = ceil + height;
  const nx = 230 - (dxR - dxL) / 2;
  const Lx = nx - dxL;
  const Rx = nx + dxR;

  const x0 = Math.min(Lx, 30) - 8;
  const x1 = Math.max(Rx, 430) + 8;
  const hatch: number[] = [];
  for (let x = x0; x < x1; x += 13) hatch.push(x);

  const fs = Math.min(72 / Math.max(t1, t2, load), 0.9);
  const t1x = nx - t1 * Math.cos(a1 * DEG) * fs;
  const t1y = ny - t1 * Math.sin(a1 * DEG) * fs;
  const t2x = nx + t2 * Math.cos(a2 * DEG) * fs;
  const t2y = ny - t2 * Math.sin(a2 * DEG) * fs;

  const gy = ny + load * fs;
  const bw = 46;
  const bh = 27;
  const by = Math.min(gy + 16, H - bh - 8);

  /* ---------- grafik nuqtalari ---------- */
  const curve: { x: number; y: number }[] = [];
  for (let a = 5; a <= 85; a += 0.5) {
    const v = twoRopes({ load, alpha1: a, alpha2: a2 }).t1;
    if (isFinite(v) && v >= 0) curve.push({ x: a, y: v });
  }

  return (
    <div className="sim">
      <div className="cols">
        <ParamPanel
          fields={fields}
          presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
          activePreset={active}
          onPreset={(id) => {
            const p = PRESETS.find((x) => x.id === id);
            if (!p) return;
            setLoad(p.load);
            setA1(p.a1);
            setA2(p.a2);
            setActive(id);
          }}
        />

        <div>
          <div className={showPlot ? "plots wide" : "plots one"}>
            <SimFrame
              caption="Erkin jism diagrammasi"
              note="Tugunga qo'yilgan kuchlar"
            >
              <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label="Ikkita arqonga osilgan yukning erkin jism diagrammasi"
              >
                <Paper id={uid} w={W} h={H} />

                {/* shift */}
                <line x1={x0} y1={ceil} x2={x1} y2={ceil} stroke={C.ink} strokeWidth={2.5} />
                {hatch.map((x, i) => (
                  <line
                    key={i}
                    x1={x}
                    y1={ceil}
                    x2={x - 7}
                    y2={ceil - 8}
                    stroke={C.ink40}
                    strokeWidth={1}
                  />
                ))}

                {/* arqonlar */}
                <line x1={Lx} y1={ceil} x2={nx} y2={ny} stroke={C.ink60} strokeWidth={1.6} />
                <line x1={Rx} y1={ceil} x2={nx} y2={ny} stroke={C.ink60} strokeWidth={1.6} />
                <circle cx={Lx} cy={ceil} r={4} fill={C.ink} />
                <circle cx={Rx} cy={ceil} r={4} fill={C.ink} />

                {/* gorizontal yordamchi va burchaklar */}
                <line
                  x1={nx - 52}
                  y1={ny}
                  x2={nx + 52}
                  y2={ny}
                  stroke={C.grid}
                  strokeWidth={1}
                  strokeDasharray="4 3"
                />
                <AngleArc cx={nx} cy={ny} radius={33} from={180} to={180 - a1} />
                <AngleArc cx={nx} cy={ny} radius={33} from={0} to={a2} />
                <MathLabel x={nx - 46} y={ny - 17} base="α" sub={1} color="reaction" size={15} />
                <MathLabel x={nx + 46} y={ny - 17} base="α" sub={2} color="reaction" size={15} />

                {/* tarangliklar */}
                <Arrow svgId={uid} x1={nx} y1={ny} x2={t1x} y2={t1y} color="reaction" width={2.8} />
                <Arrow svgId={uid} x1={nx} y1={ny} x2={t2x} y2={t2y} color="reaction" width={2.8} />
                <MathLabel x={t1x - 18} y={t1y - 10} base="T" sub={1} color="reaction" />
                <MathLabel x={t2x + 18} y={t2y - 10} base="T" sub={2} color="reaction" />

                {/* yuk */}
                <Arrow svgId={uid} x1={nx} y1={ny} x2={nx} y2={gy} color="force" width={2.8} />
                <MathLabel x={nx + 20} y={(ny + gy) / 2} base="G" color="force" />
                <line x1={nx} y1={gy} x2={nx} y2={by} stroke={C.ink60} strokeWidth={1.4} />
                <rect
                  x={nx - bw / 2}
                  y={by}
                  width={bw}
                  height={bh}
                  fill="#fff"
                  stroke={C.ink}
                  strokeWidth={1.8}
                />
                <PlainLabel x={nx} y={by + bh / 2} size={13.5}>
                  {`${Math.round(load)} N`}
                </PlainLabel>

                <circle cx={nx} cy={ny} r={4.5} fill={C.ink} />
              </svg>
            </SimFrame>

            {showPlot && (
              <SimFrame
                caption="Taranglikning burchakka bog'liqligi"
                note={`α₂ = ${a2}° qat'iy`}
              >
                <PlotXY
                  points={curve}
                  xLabel={{ base: "α", sub: 1 }}
                  yLabel={{ base: "T", sub: 1 }}
                  xTicks={[10, 30, 50, 70, 85]}
                  xMin={5}
                  xMax={85}
                  yMax={Math.max(load * 4, t1 * 1.25)}
                  marker={{ x: a1, y: t1 }}
                  reference={{ value: load, label: "G" }}
                />
              </SimFrame>
            )}
          </div>

          <Readout
            items={[
              {
                key: "t1",
                label: (
                  <>
                    Taranglik <i>T</i>
                    <sub>1</sub>
                  </>
                ),
                value: `${fmt(t1)} N`,
              },
              {
                key: "t2",
                label: (
                  <>
                    Taranglik <i>T</i>
                    <sub>2</sub>
                  </>
                ),
                value: `${fmt(t2)} N`,
              },
              {
                key: "r",
                label: (
                  <>
                    <i>T</i>
                    <sub>max</sub> / <i>G</i>
                  </>
                ),
                value: fmt(ratio, 2),
              },
            ]}
          />

          <div className="work">
            <h6>Joriy qiymatlar bo'yicha hisob</h6>
            <div className="sys">
              <div className="ln">
                <span className="lh">
                  Σ<i>F</i>
                  <sub>x</sub>
                </span>
                <span className="rl">=</span>
                <span>
                  <i>T</i>
                  <sub>1</sub> cos {a1}° = <i>T</i>
                  <sub>2</sub> cos {a2}°
                </span>
              </div>
              <div className="ln">
                <span className="lh">
                  Σ<i>F</i>
                  <sub>y</sub>
                </span>
                <span className="rl">=</span>
                <span>
                  <i>T</i>
                  <sub>1</sub> sin {a1}° + <i>T</i>
                  <sub>2</sub> sin {a2}° = {load} N
                </span>
              </div>
              <div className="ln">
                <span className="lh">
                  <i>T</i>
                  <sub>1</sub>
                </span>
                <span className="rl">=</span>
                <span>
                  {load} · cos {a2}° / sin {a1 + a2}° ={" "}
                  <b>{fmt(t1)} N</b>
                </span>
              </div>
              <div className="ln">
                <span className="lh">
                  <i>T</i>
                  <sub>2</sub>
                </span>
                <span className="rl">=</span>
                <span>
                  {load} · cos {a1}° / sin {a1 + a2}° ={" "}
                  <b>{fmt(t2)} N</b>
                </span>
              </div>
            </div>
          </div>

          {ratio < 1 ? (
            <StateNote tone="result">
              <b>Tarangliklar yuk og'irligidan kichik.</b> Burchaklar
              yetarlicha tik bo'lgani uchun kuch ikkala arqon o'rtasida
              samarali taqsimlangan.
            </StateNote>
          ) : ratio < 2 ? (
            <StateNote tone="reaction">
              <b>Taranglik yuk og'irligidan katta.</b> T<sub>max</sub> ={" "}
              {fmt(Math.max(t1, t2))} N, ya'ni yukning {fmt(ratio, 2)} baravari.
            </StateNote>
          ) : (
            <StateNote tone="force">
              <b>Kritik soha.</b> T<sub>max</sub> yuk og'irligidan{" "}
              {fmt(ratio, 1)} marta katta. Burchak nolga intilganda taranglik
              chegarasiz o'sadi.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
