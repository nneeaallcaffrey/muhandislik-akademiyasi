"use client";

import { useId, useState } from "react";
import { DEG, fmt } from "@/lib/physics/statics";
import ParamPanel, {
  Readout,
  StateNote,
  SimFrame,
  type Field,
} from "./ParamPanel";
import { Paper, Arrow, MathLabel, PlainLabel, AngleArc, C } from "./svg";

const W = 400;
const H = 400;

const QUADRANT_PRESETS = [
  { id: "q1", label: "I chorak — 30°", angle: 30 },
  { id: "q2", label: "II chorak — 120°", angle: 120 },
  { id: "q3", label: "III chorak — 215°", angle: 215 },
  { id: "q4", label: "IV chorak — 310°", angle: 310 },
];

/**
 * Kuchning koordinata o'qlariga proyeksiyasi.
 *
 * Maqsad: kosinus va sinusning qay biri qaysi o'qqa tegishli ekanini
 * yodlash emas, geometriyadan ko'rish. Yondosh katet — kosinus,
 * qarshi katet — sinus.
 */
export default function ProjectionDiagram({
  initialForce = 70,
  initialAngle = 30,
}: {
  initialForce?: number;
  initialAngle?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const [F, setF] = useState(initialForce);
  const [theta, setTheta] = useState(initialAngle);
  const [active, setActive] = useState<string | null>(null);

  const fx = F * Math.cos(theta * DEG);
  const fy = F * Math.sin(theta * DEG);

  const ox = W / 2;
  const oy = H / 2;
  const scale = 1.25;
  const tx = ox + fx * scale;
  const ty = oy - fy * scale;

  const quadrant = theta < 90 ? "I" : theta < 180 ? "II" : theta < 270 ? "III" : "IV";

  const fields: Field[] = [
    {
      id: "F",
      label: (
        <>
          Kuch <i>F</i>
        </>
      ),
      value: F,
      min: 0,
      max: 150,
      display: `${F} N`,
      aria: "Kuch kattaligi, nyuton",
      swatch: C.force,
      onChange: (v) => {
        setF(v);
        setActive(null);
      },
    },
    {
      id: "theta",
      label: (
        <>
          Burchak <i>θ</i>
        </>
      ),
      value: theta,
      min: 0,
      max: 359,
      display: `${theta}°`,
      aria: "Burchak, gradus",
      onChange: (v) => {
        setTheta(v);
        setActive(null);
      },
    },
  ];

  return (
    <div className="sim">
      <div className="cols narrow">
        <ParamPanel
          fields={fields}
          presetTitle="Choraklarni solishtiring"
          presets={QUADRANT_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
          activePreset={active}
          onPreset={(id) => {
            const p = QUADRANT_PRESETS.find((x) => x.id === id);
            if (p) {
              setTheta(p.angle);
              setActive(id);
            }
          }}
        />

        <div>
          <SimFrame
            caption="Proyeksiyalash"
            note="Yonidagi katet — kosinus, qarshisidagi katet — sinus"
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Kuchning koordinata o'qlariga proyeksiyalari"
            >
              <Paper id={uid} w={W} h={H} />

              {/* o'qlar */}
              <line x1={26} y1={oy} x2={W - 26} y2={oy} stroke={C.ink60} strokeWidth={1.4} />
              <line x1={ox} y1={H - 16} x2={ox} y2={18} stroke={C.ink60} strokeWidth={1.4} />
              <MathLabel x={W - 19} y={oy} base="x" size={15} />
              <MathLabel x={ox} y={13} base="y" size={15} />

              {/* to'g'ri burchakli uchburchak */}
              <path
                d={`M${ox} ${oy} L${tx} ${oy} L${tx} ${ty} Z`}
                fill={C.force}
                fillOpacity={0.05}
              />
              <line x1={tx} y1={ty} x2={tx} y2={oy} stroke={C.grid} strokeWidth={1.2} strokeDasharray="4 3" />
              <line x1={tx} y1={ty} x2={ox} y2={ty} stroke={C.grid} strokeWidth={1.2} strokeDasharray="4 3" />

              {/* proyeksiyalar */}
              {Math.abs(fx) > 1 && (
                <>
                  <Arrow svgId={uid} x1={ox} y1={oy} x2={tx} y2={oy} color="force" width={4} opacity={0.45} />
                  <PlainLabel x={(ox + tx) / 2} y={oy + (fy >= 0 ? 21 : -21)} color="force" size={14}>
                    F cos θ
                  </PlainLabel>
                </>
              )}
              {Math.abs(fy) > 1 && (
                <>
                  <Arrow svgId={uid} x1={ox} y1={oy} x2={ox} y2={ty} color="force" width={4} opacity={0.45} />
                  <PlainLabel x={ox + (fx >= 0 ? -44 : 44)} y={(oy + ty) / 2} color="force" size={14}>
                    F sin θ
                  </PlainLabel>
                </>
              )}

              {/* kuch vektori */}
              <Arrow svgId={uid} x1={ox} y1={oy} x2={tx} y2={ty} color="force" width={3} />
              <MathLabel
                x={(ox + tx) / 2 + (ty - oy) / (Math.hypot(tx - ox, ty - oy) || 1) * -20}
                y={(oy + ty) / 2 + (tx - ox) / (Math.hypot(tx - ox, ty - oy) || 1) * -20}
                base="F"
                color="force"
                size={17}
              />

              {/* burchak yoyi */}
              <AngleArc cx={ox} cy={oy} radius={44} from={0} to={theta} />
              <MathLabel
                x={ox + 63 * Math.cos((theta / 2) * DEG)}
                y={oy - 63 * Math.sin((theta / 2) * DEG)}
                base="θ"
                color="reaction"
              />

              {/* to'g'ri burchak belgisi */}
              {Math.abs(fx) > 8 && Math.abs(fy) > 8 && (
                <path
                  d={`M${tx + (fx > 0 ? -10 : 10)} ${oy} L${tx + (fx > 0 ? -10 : 10)} ${
                    oy - (fy > 0 ? 10 : -10)
                  } L${tx} ${oy - (fy > 0 ? 10 : -10)}`}
                  fill="none"
                  stroke={C.ink40}
                  strokeWidth={1.2}
                />
              )}

              <circle cx={ox} cy={oy} r={3.5} fill={C.ink} />
            </svg>
          </SimFrame>

          <Readout
            items={[
              {
                key: "fx",
                label: (
                  <>
                    <i>F</i>
                    <sub>x</sub> = <i>F</i> cos <i>θ</i>
                  </>
                ),
                value: `${fmt(fx)} N`,
              },
              {
                key: "fy",
                label: (
                  <>
                    <i>F</i>
                    <sub>y</sub> = <i>F</i> sin <i>θ</i>
                  </>
                ),
                value: `${fmt(fy)} N`,
              },
            ]}
          />

          <StateNote tone="reaction">
            <b>{quadrant} chorak.</b> F<sub>x</sub> — {fx >= 0 ? "musbat" : "manfiy"},
            F<sub>y</sub> — {fy >= 0 ? "musbat" : "manfiy"}. Ishoralar
            proyeksiya formulasidan bevosita kelib chiqadi.
          </StateNote>
        </div>
      </div>
    </div>
  );
}
