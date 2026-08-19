"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 470;
const H = 300;
const AX = 90;    // chap tayanch
const BX = 400;   // o'ng tayanch
const BY = 150;   // balka o'qi
const PX = 60;    // 60 px = 1 m

type Mode = "nuqta" | "yoyilgan";

/**
 * Ikki tayanchli balka reaksiyalari.
 *
 * Yukni surganda moment tenglamalari orqali topilgan reaksiyalar real
 * vaqtda o'zgaradi. Yoyilgan yuk rejimida uning natijaviy kuchi
 * og'irlik markaziga qo'yilishi ko'rsatiladi.
 */
export default function BeamReactions() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [mode, setMode] = useState<Mode>("nuqta");
  const [px, setPx] = useState(250);
  const [F, setF] = useState(80);
  const [dragging, setDragging] = useState(false);

  const L = (BX - AX) / PX;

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
    setPx(Math.max(AX + 20, Math.min(BX - 20, x)));
  }

  /* ---------- reaksiyalar ---------- */
  let a: number;   // chap tayanchdan yuk markazigacha
  let Ftot: number;

  if (mode === "nuqta") {
    a = (px - AX) / PX;
    Ftot = F;
  } else {
    // yoyilgan yuk: px — yoyilma markazi, uzunligi doimiy
    a = (px - AX) / PX;
    Ftot = F;
  }

  const RB = (Ftot * a) / L;
  const RA = Ftot - RB;

  const sc = 0.62;
  const spanPx = 130; // yoyilgan yuk uzunligi

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Parametrlar</h5>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                <span className="tag" style={{ background: C.force }} />
                {mode === "nuqta" ? <>Yuk <i>F</i></> : <>Jami yuk <i>Q</i></>}
              </span>
              <span className="val">{F} N</span>
            </div>
            <input
              type="range"
              min={20}
              max={140}
              step={5}
              value={F}
              aria-label="Yuk kattaligi, nyuton"
              onChange={(e) => setF(Number(e.target.value))}
            />
          </div>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Masofa <i>a</i>
              </span>
              <span className="val">{fmt(a, 2)} m</span>
            </div>
            <input
              type="range"
              min={AX + 20}
              max={BX - 20}
              step={1}
              value={px}
              aria-label="Yukning chap tayanchdan masofasi"
              onChange={(e) => setPx(Number(e.target.value))}
            />
          </div>

          <p className="drag-tip">
            Yukni balka bo&apos;ylab suring — reaksiyalar qanday
            qayta taqsimlanishini kuzating
          </p>
        </div>

        <div>
          <SimFrame
            caption="Ikki tayanchli balka"
            note={`Oraliq L = ${fmt(L, 2)} m`}
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={mode === "nuqta"}
                  onClick={() => setMode("nuqta")}
                >
                  To&apos;plangan yuk
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={mode === "yoyilgan"}
                  onClick={() => setMode("yoyilgan")}
                >
                  Yoyilgan yuk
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
              aria-label="Ikki tayanchli balka va tayanch reaksiyalari"
            >
              <Paper id={uid} w={W} h={H} />

              {/* balka */}
              <rect x={AX - 24} y={BY - 9} width={BX - AX + 48} height={18} fill="#fff" stroke={C.ink} strokeWidth={2} />

              {/* chap tayanch — sharnirli-qo'zg'almas */}
              <path d={`M${AX} ${BY + 9} L${AX - 24} ${BY + 52} L${AX + 24} ${BY + 52} Z`} fill="#fff" stroke={C.ink} strokeWidth={2} />
              <line x1={AX - 40} y1={BY + 52} x2={AX + 40} y2={BY + 52} stroke={C.ink} strokeWidth={2.5} />
              {Array.from({ length: 7 }, (_, i) => (
                <line key={i} x1={AX - 34 + i * 12} y1={BY + 52} x2={AX - 41 + i * 12} y2={BY + 60} stroke={C.ink40} strokeWidth={1} />
              ))}

              {/* o'ng tayanch — rolikli */}
              <path d={`M${BX} ${BY + 9} L${BX - 24} ${BY + 40} L${BX + 24} ${BY + 40} Z`} fill="#fff" stroke={C.ink} strokeWidth={2} />
              <circle cx={BX - 13} cy={BY + 48} r={8} fill="#fff" stroke={C.ink} strokeWidth={1.6} />
              <circle cx={BX + 13} cy={BY + 48} r={8} fill="#fff" stroke={C.ink} strokeWidth={1.6} />
              <line x1={BX - 40} y1={BY + 56} x2={BX + 40} y2={BY + 56} stroke={C.ink} strokeWidth={2.5} />
              {Array.from({ length: 7 }, (_, i) => (
                <line key={i} x1={BX - 34 + i * 12} y1={BY + 56} x2={BX - 41 + i * 12} y2={BY + 64} stroke={C.ink40} strokeWidth={1} />
              ))}

              {/* yuk */}
              {mode === "nuqta" ? (
                <>
                  <Arrow svgId={uid} x1={px} y1={BY - 26 - F * sc} x2={px} y2={BY - 12} color="force" width={3} />
                  <MathLabel x={px + 22} y={BY - 26 - F * sc * 0.5} base="F" color="force" />
                </>
              ) : (
                <>
                  <line
                    x1={px - spanPx / 2}
                    y1={BY - 26 - F * sc * 0.5}
                    x2={px + spanPx / 2}
                    y2={BY - 26 - F * sc * 0.5}
                    stroke={C.force}
                    strokeWidth={2}
                  />
                  {Array.from({ length: 7 }, (_, i) => {
                    const x = px - spanPx / 2 + (i * spanPx) / 6;
                    return (
                      <Arrow
                        key={i}
                        svgId={uid}
                        x1={x}
                        y1={BY - 26 - F * sc * 0.5}
                        x2={x}
                        y2={BY - 12}
                        color="force"
                        width={1.8}
                        opacity={0.55}
                      />
                    );
                  })}
                  <MathLabel x={px} y={BY - 42 - F * sc * 0.5} base="q" color="force" size={16} />
                  {/* natijaviy kuch */}
                  <Arrow svgId={uid} x1={px} y1={BY - 26 - F * sc} x2={px} y2={BY - 12} color="result" width={2.6} dashed />
                  <MathLabel x={px + 24} y={BY - 30 - F * sc * 0.8} base="Q" color="result" size={16} />
                </>
              )}

              {/* reaksiyalar */}
              <Arrow svgId={uid} x1={AX} y1={BY + 9} x2={AX} y2={BY + 9 - RA * sc - 20} color="reaction" width={2.8} />
              <MathLabel x={AX - 26} y={BY - RA * sc * 0.5} base="R" sub="A" color="reaction" />

              <Arrow svgId={uid} x1={BX} y1={BY + 9} x2={BX} y2={BY + 9 - RB * sc - 20} color="reaction" width={2.8} />
              <MathLabel x={BX + 26} y={BY - RB * sc * 0.5} base="R" sub="B" color="reaction" />

              {/* o'lchamlar */}
              <line x1={AX} y1={BY + 82} x2={px} y2={BY + 82} stroke={C.ink40} strokeWidth={1} />
              <line x1={AX} y1={BY + 76} x2={AX} y2={BY + 88} stroke={C.ink40} strokeWidth={1} />
              <line x1={px} y1={BY + 76} x2={px} y2={BY + 88} stroke={C.ink40} strokeWidth={1} />
              <PlainLabel x={(AX + px) / 2} y={BY + 98} size={13}>
                {`a = ${fmt(a, 2)} m`}
              </PlainLabel>

              <line x1={px} y1={BY + 82} x2={BX} y2={BY + 82} stroke={C.ink40} strokeWidth={1} />
              <line x1={BX} y1={BY + 76} x2={BX} y2={BY + 88} stroke={C.ink40} strokeWidth={1} />
              <PlainLabel x={(px + BX) / 2} y={BY + 98} size={13}>
                {`b = ${fmt(L - a, 2)} m`}
              </PlainLabel>

              <MathLabel x={AX} y={BY + 74} base="A" size={15} />
              <MathLabel x={BX} y={BY + 74} base="B" size={15} />

              {/* tutqich */}
              <circle cx={px} cy={BY} r={20} fill={C.ink} fillOpacity={dragging ? 0.1 : 0.04} style={{ cursor: "grab" }} />
              <circle cx={px} cy={BY} r={11} fill="#fff" stroke={C.ink} strokeWidth={2} style={{ cursor: "grab" }} />
              <path d={`M${px - 4} ${BY} h8 M${px} ${BY - 4} v8`} stroke={C.ink60} strokeWidth={1.6} />
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "a", label: <>Reaksiya <i>R</i><sub>A</sub></>, value: `${fmt(RA)} N` },
              { key: "b", label: <>Reaksiya <i>R</i><sub>B</sub></>, value: `${fmt(RB)} N` },
              { key: "s", label: "Yig'indi", value: `${fmt(RA + RB)} N` },
            ]}
          />

          <StateNote tone="reaction">
            <b>Reaksiyalar richag qoidasi bo&apos;yicha taqsimlanadi.</b> Yuk
            qaysi tayanchga yaqin bo&apos;lsa, o&apos;sha tayanch ko&apos;proq
            yuk oladi. Yig&apos;indi esa har doim yuk kattaligiga teng:{" "}
            <i>R</i><sub>A</sub> + <i>R</i><sub>B</sub> = {fmt(F, 0)} N — bu
            vertikal proyeksiyalar tenglamasidan kelib chiqadi.
            {mode === "yoyilgan" &&
              " Yoyilgan yuk hisobda o'zining natijaviy kuchi bilan almashtiriladi (yashil punktir)."}
          </StateNote>
        </div>
      </div>
    </div>
  );
}
