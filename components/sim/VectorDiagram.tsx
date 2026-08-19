"use client";

import { useId, useState } from "react";
import {
  type Force,
  resultant,
  polygonPoints,
  projectX,
  projectY,
  fmt,
} from "@/lib/physics/statics";
import ParamPanel, {
  Readout,
  StateNote,
  SimFrame,
  type Field,
  type Preset,
} from "./ParamPanel";
import {
  Paper,
  Arrow,
  Axes,
  MathLabel,
  PlainLabel,
  segmentLabelPos,
  C,
} from "./svg";

const SIZE = 320;

type PresetSet = { id: string; label: string; forces: Force[] };

const DEFAULT_PRESETS: PresetSet[] = [
  {
    id: "uch-teng",
    label: "Uch teng kuch — 120°",
    forces: [
      { magnitude: 60, angle: 90 },
      { magnitude: 60, angle: 210 },
      { magnitude: 60, angle: 330 },
    ],
  },
  {
    id: "qarama-qarshi",
    label: "Ikki qarama-qarshi kuch",
    forces: [
      { magnitude: 70, angle: 0 },
      { magnitude: 70, angle: 180 },
      { magnitude: 0, angle: 90 },
    ],
  },
  {
    id: "muvozanatsiz",
    label: "Muvozanatsiz holat",
    forces: [
      { magnitude: 80, angle: 40 },
      { magnitude: 50, angle: 120 },
      { magnitude: 30, angle: 250 },
    ],
  },
  {
    id: "yuk-arqon",
    label: "Yuk va ikkita arqon",
    forces: [
      { magnitude: 80, angle: 270 },
      { magnitude: 57, angle: 45 },
      { magnitude: 57, angle: 135 },
    ],
  },
];

/**
 * Kuchlar diagrammasi va kuch ko'pburchagi.
 *
 * B2 (LunchBox Live Schematic): parametr o'zgarganda ikkala chizma ham
 * bir vaqtda yangilanadi — talaba geometrik va analitik shart o'rtasidagi
 * bog'lanishni bevosita ko'radi.
 */
export default function VectorDiagram({
  initial,
  presets = DEFAULT_PRESETS,
  showPolygon = true,
}: {
  initial?: Force[];
  presets?: PresetSet[];
  showPolygon?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const [forces, setForces] = useState<Force[]>(
    initial ?? presets[0].forces.map((f) => ({ ...f }))
  );
  const [active, setActive] = useState<string | null>(presets[0]?.id ?? null);

  const r = resultant(forces);

  const update = (i: number, patch: Partial<Force>) => {
    setForces((prev) =>
      prev.map((f, k) => (k === i ? { ...f, ...patch } : f))
    );
    setActive(null);
  };

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setForces(p.forces.map((f) => ({ ...f })));
    setActive(id);
  };

  const fields: Field[] = forces.flatMap((f, i) => [
    {
      id: `m${i}`,
      label: (
        <>
          <i>F</i>
          <sub>{i + 1}</sub>
        </>
      ),
      value: f.magnitude,
      min: 0,
      max: 100,
      display: `${Math.round(f.magnitude)} N`,
      aria: `${i + 1}-kuchning kattaligi, nyuton`,
      swatch: C.force,
      onChange: (v) => update(i, { magnitude: v }),
    },
    {
      id: `a${i}`,
      label: (
        <>
          burchak <i>θ</i>
          <sub>{i + 1}</sub>
        </>
      ),
      value: f.angle,
      min: 0,
      max: 359,
      display: `${Math.round(f.angle)}°`,
      aria: `${i + 1}-kuchning burchagi, gradus`,
      onChange: (v) => update(i, { angle: v }),
    },
  ]);

  /* ---------- masshtab ---------- */
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const maxLen = Math.max(...forces.map((f) => f.magnitude), r.magnitude, 10);
  const scale = 110 / maxLen;

  /* ---------- ko'pburchak masshtabi ---------- */
  const pts = polygonPoints(forces);
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const spanX = Math.max(...xs) - Math.min(...xs) || 1;
  const spanY = Math.max(...ys) - Math.min(...ys) || 1;
  const ps = Math.min(185 / spanX, 185 / spanY);
  const ox = cx - ((Math.min(...xs) + Math.max(...xs)) / 2) * ps;
  const oy = cy + ((Math.min(...ys) + Math.max(...ys)) / 2) * ps;

  return (
    <div className="sim">
      <div className={showPolygon ? "cols" : "cols narrow"}>
        <ParamPanel
          fields={fields}
          presets={presets.map((p): Preset => ({ id: p.id, label: p.label }))}
          activePreset={active}
          onPreset={applyPreset}
        />

        <div>
          <div className={showPolygon ? "plots" : "plots one"}>
            {/* ---- kuchlar bir nuqtada ---- */}
            <SimFrame
              caption="Kuchlar diagrammasi"
              note="Kesishuv markaziga qo'yilgan kuchlar"
            >
              <svg
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                role="img"
                aria-label="Kesishuv markaziga qo'yilgan kuchlar diagrammasi"
              >
                <Paper id={`${uid}a`} w={SIZE} h={SIZE} />
                <Axes cx={cx} cy={cy} w={SIZE} h={SIZE} />

                {forces.map((f, i) => {
                  if (f.magnitude < 0.5) return null;
                  const x = cx + projectX(f) * scale;
                  const y = cy - projectY(f) * scale;
                  const lp = segmentLabelPos(cx, cy, x, y, 18);
                  return (
                    <g key={i}>
                      <Arrow
                        svgId={`${uid}a`}
                        x1={cx}
                        y1={cy}
                        x2={x}
                        y2={y}
                        color="force"
                      />
                      <MathLabel
                        x={lp.x}
                        y={lp.y}
                        base="F"
                        sub={i + 1}
                        color="force"
                      />
                    </g>
                  );
                })}

                {!r.equilibrium && (
                  <>
                    <Arrow
                      svgId={`${uid}a`}
                      x1={cx}
                      y1={cy}
                      x2={cx + r.sx * scale}
                      y2={cy - r.sy * scale}
                      color="result"
                      dashed
                    />
                    <MathLabel
                      {...segmentLabelPos(
                        cx,
                        cy,
                        cx + r.sx * scale,
                        cy - r.sy * scale,
                        -18
                      )}
                      base="R"
                      color="result"
                    />
                  </>
                )}

                <circle cx={cx} cy={cy} r={3.5} fill={C.ink} />
              </svg>
            </SimFrame>

            {/* ---- kuch ko'pburchagi ---- */}
            {showPolygon && (
              <SimFrame
                caption="Kuch ko'pburchagi"
                note="Ketma-ket qo'yilgan kuchlar"
              >
                <svg
                  viewBox={`0 0 ${SIZE} ${SIZE}`}
                  role="img"
                  aria-label="Kuch ko'pburchagi"
                >
                  <Paper id={`${uid}b`} w={SIZE} h={SIZE} />

                  {forces.map((f, i) => {
                    if (f.magnitude < 0.5) return null;
                    const a = pts[i];
                    const b = pts[i + 1];
                    const x1 = ox + a.x * ps;
                    const y1 = oy - a.y * ps;
                    const x2 = ox + b.x * ps;
                    const y2 = oy - b.y * ps;
                    const lp = segmentLabelPos(x1, y1, x2, y2, 19);
                    return (
                      <g key={i}>
                        <Arrow
                          svgId={`${uid}b`}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          color="force"
                        />
                        <MathLabel
                          x={lp.x}
                          y={lp.y}
                          base="F"
                          sub={i + 1}
                          color="force"
                        />
                      </g>
                    );
                  })}

                  {!r.equilibrium && (
                    <>
                      <Arrow
                        svgId={`${uid}b`}
                        x1={ox}
                        y1={oy}
                        x2={ox + pts[pts.length - 1].x * ps}
                        y2={oy - pts[pts.length - 1].y * ps}
                        color="result"
                        dashed
                      />
                      <MathLabel
                        {...segmentLabelPos(
                          ox,
                          oy,
                          ox + pts[pts.length - 1].x * ps,
                          oy - pts[pts.length - 1].y * ps,
                          -20
                        )}
                        base="R"
                        color="result"
                      />
                    </>
                  )}

                  <circle cx={ox} cy={oy} r={4} fill={C.ink} />
                  <PlainLabel x={ox} y={oy + 22} size={13}>
                    {r.equilibrium ? "yopiq" : "boshi"}
                  </PlainLabel>
                </svg>
              </SimFrame>
            )}
          </div>

          <Readout
            items={[
              {
                key: "sx",
                label: (
                  <>
                    Σ<i>F</i>
                    <sub>x</sub>
                  </>
                ),
                value: `${fmt(r.sx)} N`,
              },
              {
                key: "sy",
                label: (
                  <>
                    Σ<i>F</i>
                    <sub>y</sub>
                  </>
                ),
                value: `${fmt(r.sy)} N`,
              },
              {
                key: "r",
                label: (
                  <>
                    Natijaviy <i>R</i>
                  </>
                ),
                value: `${fmt(r.magnitude)} N`,
              },
            ]}
          />

          {r.equilibrium ? (
            <StateNote tone="result">
              <b>Sistema muvozanatda.</b> Ko'pburchak yopiq: oxirgi kuchning
              uchi birinchi kuchning boshi bilan ustma-ust tushdi. Bir vaqtda
              ΣF<sub>x</sub> = 0 va ΣF<sub>y</sub> = 0 shartlari bajarilgan.
            </StateNote>
          ) : (
            <StateNote tone="force">
              <b>Sistema muvozanatda emas.</b> Ko'pburchakning ochiq tomoni
              natijaviy kuchni ifodalaydi: R = {fmt(r.magnitude)} N, yo'nalishi{" "}
              {fmt(r.angle, 0)}°.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
