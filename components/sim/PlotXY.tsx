"use client";

import { useId } from "react";
import { Paper, MathLabel, PlainLabel, C } from "./svg";

const W = 320;
const H = 330;

export type Point = { x: number; y: number };

/**
 * Ikki o'lchamli grafik.
 *
 * Umumiy primitiv: egilish yuzasi kesimi, qator yaqinlashishi,
 * kuchlanish epyurasi va boshqalar uchun ham ishlatiladi.
 */
export default function PlotXY({
  points,
  xMin,
  xMax,
  yMax,
  xTicks,
  xLabel,
  yLabel,
  marker,
  reference,
  color = "reaction",
}: {
  points: Point[];
  xMin: number;
  xMax: number;
  yMax: number;
  xTicks: number[];
  xLabel: { base: string; sub?: string | number };
  yLabel: { base: string; sub?: string | number };
  /** Joriy holatni ko'rsatuvchi nuqta */
  marker?: Point;
  /** Gorizontal solishtirish chizig'i, masalan yuk og'irligi */
  reference?: { value: number; label: string };
  color?: "reaction" | "force" | "result";
}) {
  const uid = useId().replace(/:/g, "");

  const L = 56;
  const R = 16;
  const T = 22;
  const B = 54;
  const w = W - L - R;
  const h = H - T - B;

  const X = (v: number) => L + ((v - xMin) / (xMax - xMin)) * w;
  const Y = (v: number) => T + h - (Math.min(v, yMax) / yMax) * h;

  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`)
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMax * f);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik">
      <Paper id={uid} w={W} h={H} />

      {/* o'qlar */}
      <line x1={L} y1={T} x2={L} y2={T + h} stroke={C.ink60} strokeWidth={1.5} />
      <line x1={L} y1={T + h} x2={L + w} y2={T + h} stroke={C.ink60} strokeWidth={1.5} />

      {/* y bo'linmalari */}
      {yTicks.map((v, i) => (
        <g key={i}>
          {i > 0 && (
            <line
              x1={L}
              y1={Y(v)}
              x2={L + w}
              y2={Y(v)}
              stroke={C.grid}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}
          <PlainLabel x={L - 10} y={Y(v)} anchor="end" size={12.5}>
            {Math.round(v)}
          </PlainLabel>
        </g>
      ))}

      {/* x bo'linmalari */}
      {xTicks.map((v) => (
        <PlainLabel key={v} x={X(v)} y={T + h + 18} size={12.5}>
          {`${v}°`}
        </PlainLabel>
      ))}

      <MathLabel
        x={L + w / 2}
        y={T + h + 42}
        base={xLabel.base}
        sub={xLabel.sub}
        size={15}
      />
      <MathLabel x={L - 38} y={T + h / 2} base={yLabel.base} sub={yLabel.sub} size={15} />

      {/* solishtirish chizig'i */}
      {reference && reference.value <= yMax && (
        <>
          <line
            x1={L}
            y1={Y(reference.value)}
            x2={L + w}
            y2={Y(reference.value)}
            stroke={C.force}
            strokeWidth={1.4}
            strokeDasharray="5 4"
          />
          <MathLabel
            x={L + w - 20}
            y={Y(reference.value) - 14}
            base={reference.label}
            color="force"
            size={15}
          />
        </>
      )}

      {/* egri chiziq */}
      <path d={path} fill="none" stroke={C[color]} strokeWidth={2.4} />

      {/* joriy nuqta */}
      {marker && (
        <>
          <line
            x1={X(marker.x)}
            y1={T + h}
            x2={X(marker.x)}
            y2={Y(marker.y)}
            stroke={C.ink40}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <circle cx={X(marker.x)} cy={Y(marker.y)} r={5} fill={C.result} />
          <PlainLabel x={X(marker.x)} y={Y(marker.y) - 18} color="result" size={13.5}>
            {marker.y.toFixed(1).replace(".", ",")}
          </PlainLabel>
        </>
      )}
    </svg>
  );
}
