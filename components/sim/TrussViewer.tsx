"use client";

import { useId, useState } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";
import {
  solveTruss,
  ZERO_TOL,
  type Joint,
  type Member,
} from "@/lib/physics/truss";

const W = 470;
const H = 300;

/* ---------- geometriya: uch panelli ferma ----------
   Pastki payanda: A — D — B
   Yuqori payanda: E — F                                */
const JOINTS: Joint[] = [
  { id: "A", x: 70, y: 230 },
  { id: "D", x: 235, y: 230 },
  { id: "B", x: 400, y: 230 },
  { id: "E", x: 152, y: 110 },
  { id: "F", x: 318, y: 110 },
];

const MEMBERS: Member[] = [
  { a: "A", b: "D" },
  { a: "D", b: "B" },
  { a: "A", b: "E" },
  { a: "E", b: "D" },
  { a: "E", b: "F" },
  { a: "D", b: "F" },
  { a: "F", b: "B" },
];

const LOAD_POINTS = [
  { id: "D", nomi: "Pastki tugun D" },
  { id: "E", nomi: "Chap yuqori tugun E" },
  { id: "F", nomi: "O'ng yuqori tugun F" },
];

export default function TrussViewer() {
  const uid = useId().replace(/:/g, "");
  const [at, setAt] = useState("D");
  const [P, setP] = useState(100);

  const res = solveTruss(
    JOINTS,
    MEMBERS,
    [
      { joint: "A", kind: "pin" },
      { joint: "B", kind: "roller" },
    ],
    [{ joint: at, fx: 0, fy: -P }]
  );

  const pos = new Map(JOINTS.map((j) => [j.id, j]));
  const maxF = Math.max(...res.forces.map((f) => Math.abs(f)), 1);

  const zeros = res.forces.filter((f) => Math.abs(f) < ZERO_TOL).length;
  const RA = res.reactions["A"];
  const RB = res.reactions["B"];

  const loadJoint = pos.get(at)!;

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Yuk</h5>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                <span className="tag" style={{ background: C.force }} />
                Kuch <i>P</i>
              </span>
              <span className="val">{P} kN</span>
            </div>
            <input
              type="range"
              min={20}
              max={160}
              step={10}
              value={P}
              aria-label="Yuk kattaligi"
              onChange={(e) => setP(Number(e.target.value))}
            />
          </div>

          <div className="presets">
            <p>Yuk qo&apos;yilgan tugun</p>
            {LOAD_POINTS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="btn"
                aria-pressed={at === p.id}
                onClick={() => setAt(p.id)}
              >
                {p.nomi}
              </button>
            ))}
          </div>

          <p className="drag-tip">
            Ko&apos;k — cho&apos;zilish, qizil — siqilish, kulrang — nol
            sterjen
          </p>
        </div>

        <div>
          <SimFrame
            caption="Ferma"
            note="Sterjen qalinligi zo'riqish kattaligiga proportsional"
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="Ferma va sterjenlardagi zo'riqishlar"
            >
              <Paper id={uid} w={W} h={H} />

              {/* sterjenlar */}
              {MEMBERS.map((m, i) => {
                const a = pos.get(m.a)!;
                const b = pos.get(m.b)!;
                const S = res.forces[i] ?? 0;
                const zero = Math.abs(S) < ZERO_TOL;
                const col = zero ? C.ink40 : S > 0 ? C.reaction : C.force;
                const wdt = zero ? 2 : 2.4 + (Math.abs(S) / maxF) * 5;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={i}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={col}
                      strokeWidth={wdt}
                      strokeDasharray={zero ? "6 5" : undefined}
                      strokeLinecap="round"
                    />
                    <PlainLabel x={mx} y={my - 14} size={13} color={zero ? "ink" : "ink"}>
                      {zero ? "0" : fmt(S, 0)}
                    </PlainLabel>
                  </g>
                );
              })}

              {/* tugunlar */}
              {JOINTS.map((j) => (
                <g key={j.id}>
                  <circle cx={j.x} cy={j.y} r={5.5} fill="#fff" stroke={C.ink} strokeWidth={2} />
                  <MathLabel x={j.x} y={j.y + 22} base={j.id} size={15} />
                </g>
              ))}

              {/* tayanchlar */}
              <path d={`M70 236 L52 268 L88 268 Z`} fill="#fff" stroke={C.ink} strokeWidth={2} />
              <line x1={40} y1={268} x2={100} y2={268} stroke={C.ink} strokeWidth={2.5} />
              <path d={`M400 236 L382 262 L418 262 Z`} fill="#fff" stroke={C.ink} strokeWidth={2} />
              <circle cx={391} cy={269} r={7} fill="#fff" stroke={C.ink} strokeWidth={1.6} />
              <circle cx={409} cy={269} r={7} fill="#fff" stroke={C.ink} strokeWidth={1.6} />
              <line x1={370} y1={276} x2={430} y2={276} stroke={C.ink} strokeWidth={2.5} />

              {/* yuk */}
              <Arrow
                svgId={uid}
                x1={loadJoint.x}
                y1={loadJoint.y - 20 - P * 0.42}
                x2={loadJoint.x}
                y2={loadJoint.y - 12}
                color="force"
                width={3}
              />
              <MathLabel
                x={loadJoint.x + 22}
                y={loadJoint.y - 26 - P * 0.2}
                base="P"
                color="force"
              />

              {/* reaksiyalar */}
              {RA && (
                <>
                  <Arrow svgId={uid} x1={70} y1={236} x2={70} y2={236 - Math.abs(RA.y) * 0.42 - 14} color="reaction" width={2.6} />
                  <MathLabel x={44} y={236 - Math.abs(RA.y) * 0.25} base="R" sub="A" color="reaction" size={15} />
                </>
              )}
              {RB && (
                <>
                  <Arrow svgId={uid} x1={400} y1={236} x2={400} y2={236 - Math.abs(RB.y) * 0.42 - 14} color="reaction" width={2.6} />
                  <MathLabel x={428} y={236 - Math.abs(RB.y) * 0.25} base="R" sub="B" color="reaction" size={15} />
                </>
              )}
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "a", label: <>Reaksiya <i>R</i><sub>A</sub></>, value: `${fmt(RA?.y ?? 0)} kN` },
              { key: "b", label: <>Reaksiya <i>R</i><sub>B</sub></>, value: `${fmt(RB?.y ?? 0)} kN` },
              { key: "z", label: "Nol sterjenlar", value: `${zeros} ta` },
            ]}
          />

          <StateNote tone="reaction">
            <b>Statik aniqlanish tekshiruvi.</b> Fermada {MEMBERS.length} ta
            sterjen, {JOINTS.length} ta tugun va 3 ta tayanch reaksiyasi bor.
            Shart bajariladi: {MEMBERS.length} + 3 = 2 · {JOINTS.length}.
            Demak barcha zo&apos;riqishlar faqat muvozanat tenglamalari bilan
            topiladi.{" "}
            {zeros > 0
              ? `Hozirgi yuklanishda ${zeros} ta nol sterjen bor — ular berilgan holatda ishlamaydi, lekin ustuvorlik uchun zarur.`
              : "Hozirgi yuklanishda barcha sterjenlar ishlamoqda."}
          </StateNote>
        </div>
      </div>
    </div>
  );
}
