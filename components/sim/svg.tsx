"use client";

import { ReactNode } from "react";

/**
 * Barcha simulyatsiyalar uchun umumiy SVG qismlari.
 *
 * QOIDA (PROJECT.md, 15b-bo'lim, 2-qaror):
 * SVG ichidagi matn 13px dan kichik bo'lmaydi.
 */

export const C = {
  ink: "#16202e",
  ink60: "#4e5866",
  ink40: "#7c8593",
  grid: "#d5dce5",
  force: "#c0392b",
  reaction: "#1f6fb2",
  result: "#2e8b57",
} as const;

export type Semantic = "force" | "reaction" | "result" | "ink";

const MIN_FONT = 13;

/* ---------- millimetrli qog'oz foni va strelka uchlari ---------- */

export function Paper({ id, w, h }: { id: string; w: number; h: number }) {
  return (
    <>
      <defs>
        <pattern
          id={`${id}-grid`}
          width={12}
          height={12}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M12 0H0V12"
            fill="none"
            stroke={C.grid}
            strokeWidth={0.5}
          />
        </pattern>
        {(["force", "reaction", "result", "ink"] as Semantic[]).map((k) => (
          <marker
            key={k}
            id={`${id}-arrow-${k}`}
            viewBox="0 0 10 10"
            refX={9}
            refY={5}
            markerWidth={3}
            markerHeight={3}
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill={C[k === "ink" ? "ink" : k]} />
          </marker>
        ))}
      </defs>
      <rect x={0} y={0} width={w} height={h} fill={`url(#${id}-grid)`} />
    </>
  );
}

/* ---------- vektor ---------- */

export function Arrow({
  svgId,
  x1,
  y1,
  x2,
  y2,
  color = "force",
  width = 2.6,
  dashed = false,
  opacity = 1,
}: {
  svgId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: Semantic;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={C[color === "ink" ? "ink" : color]}
      strokeWidth={width}
      strokeOpacity={opacity}
      strokeDasharray={dashed ? "6 4" : undefined}
      markerEnd={`url(#${svgId}-arrow-${color})`}
    />
  );
}

/* ---------- yorliqlar ---------- */

/**
 * Matematik yorliq: kursiv serif, indeks bilan.
 * Oq halo qo'yiladi — chiziq ustiga tushsa ham o'qiladi.
 */
export function MathLabel({
  x,
  y,
  base,
  sub,
  color = "ink",
  size = 16,
}: {
  x: number;
  y: number;
  base: string;
  sub?: string | number;
  color?: Semantic;
  size?: number;
}) {
  const s = Math.max(size, MIN_FONT);
  return (
    <text
      x={x}
      y={y}
      fill={C[color === "ink" ? "ink" : color]}
      fontSize={s}
      fontWeight={600}
      fontStyle="italic"
      fontFamily="var(--font-serif), Georgia, serif"
      textAnchor="middle"
      dominantBaseline="middle"
      stroke="#ffffff"
      strokeWidth={4.5}
      paintOrder="stroke fill"
      strokeLinejoin="round"
    >
      {base}
      {sub !== undefined && (
        <tspan fontSize={s * 0.66} dy={s * 0.26}>
          {sub}
        </tspan>
      )}
    </text>
  );
}

/** Oddiy matn yorlig'i — sonlar, birliklar, izohlar */
export function PlainLabel({
  x,
  y,
  children,
  color = "ink",
  size = 13.5,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: Semantic;
  size?: number;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      fill={C[color === "ink" ? "ink" : color]}
      fontSize={Math.max(size, MIN_FONT)}
      fontFamily="var(--font-mono), ui-monospace, monospace"
      textAnchor={anchor}
      dominantBaseline="middle"
      stroke="#ffffff"
      strokeWidth={4}
      paintOrder="stroke fill"
      strokeLinejoin="round"
    >
      {children}
    </text>
  );
}

/**
 * Kesma o'rtasidan perpendikulyar siljitilgan yorliq.
 * Vektor ustiga tushib qolmasligi uchun.
 */
export function segmentLabelPos(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  offset: number
): { x: number; y: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: (x1 + x2) / 2 + (-dy / len) * offset,
    y: (y1 + y2) / 2 + (dx / len) * offset,
  };
}

/* ---------- koordinata o'qlari ---------- */

export function Axes({
  cx,
  cy,
  w,
  h,
  pad = 22,
}: {
  cx: number;
  cy: number;
  w: number;
  h: number;
  pad?: number;
}) {
  return (
    <>
      <line x1={pad} y1={cy} x2={w - pad} y2={cy} stroke={C.grid} strokeWidth={1} />
      <line x1={cx} y1={pad} x2={cx} y2={h - pad} stroke={C.grid} strokeWidth={1} />
      <MathLabel x={w - pad + 8} y={cy} base="x" color="ink" size={15} />
      <MathLabel x={cx} y={pad - 8} base="y" color="ink" size={15} />
    </>
  );
}

/** Burchak yoyi */
export function AngleArc({
  cx,
  cy,
  radius,
  from,
  to,
  color = "reaction",
}: {
  cx: number;
  cy: number;
  radius: number;
  /** boshlang'ich burchak, gradus */
  from: number;
  /** oxirgi burchak, gradus */
  to: number;
  color?: Semantic;
}) {
  const rad = Math.PI / 180;
  const x0 = cx + radius * Math.cos(from * rad);
  const y0 = cy - radius * Math.sin(from * rad);
  const x1 = cx + radius * Math.cos(to * rad);
  const y1 = cy - radius * Math.sin(to * rad);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const sweep = to > from ? 0 : 1;
  return (
    <path
      d={`M${x0} ${y0} A${radius} ${radius} 0 ${large} ${sweep} ${x1} ${y1}`}
      fill="none"
      stroke={C[color === "ink" ? "ink" : color]}
      strokeWidth={1.4}
    />
  );
}
