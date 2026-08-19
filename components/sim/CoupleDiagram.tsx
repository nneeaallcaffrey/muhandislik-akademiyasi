"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 470;
const H = 340;
const PX = 50; // 50 px = 1 m

/** juft kuchning ta'sir chiziqlari — vertikal kuchlar, gorizontal yelka */
const YA = 190;

/**
 * Juft kuch va uning momenti.
 *
 * Asosiy g'oya: moment markazi O ni ixtiyoriy joyga surganda har bir
 * kuchning momenti alohida o'zgaradi, lekin ularning yig'indisi
 * o'zgarmaydi. Bu juft kuch momenti erkin vektor ekanini ko'rsatadi.
 */
export default function CoupleDiagram() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [xa, setXa] = useState(150);
  const [xb, setXb] = useState(330);
  const [F, setF] = useState(70);
  const [ox, setOx] = useState(240);
  const [oy, setOy] = useState(272);
  const [grab, setGrab] = useState<"markaz" | "yelka">("markaz");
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
    if (grab === "markaz") {
      setOx(Math.max(30, Math.min(440, x)));
      setOy(Math.max(30, Math.min(310, y)));
    } else {
      setXb(Math.max(xa + 50, Math.min(430, x)));
    }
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

  /* ---------- fizika ----------
     A nuqtada kuch yuqoriga (+F), B nuqtada pastga (−F).
     M = x·Fy − y·Fx,  musbat — soat strelkasiga teskari.          */
  const arm = (xb - xa) / PX;

  const rxA = (xa - ox) / PX;
  const rxB = (xb - ox) / PX;

  const M1 = rxA * F;        // A dagi kuch: Fy = +F
  const M2 = rxB * -F;       // B dagi kuch: Fy = −F
  const M = M1 + M2;         // = −F · arm, markazdan bog'liq emas

  const fLen = 30 + F * 0.85;
  const mR = 30 + Math.min(Math.abs(M) * 5, 32);

  const hx = grab === "markaz" ? ox : xb;
  const hy = grab === "markaz" ? oy : YA;

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Parametrlar</h5>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                <span className="tag" style={{ background: C.force }} />
                Kuch <i>F</i>
              </span>
              <span className="val">{F} N</span>
            </div>
            <input
              type="range"
              min={20}
              max={110}
              step={1}
              value={F}
              aria-label="Kuch kattaligi, nyuton"
              onChange={(e) => setF(Number(e.target.value))}
            />
          </div>

          <div className="fld">
            <div className="lab">
              <span className="nm">
                Yelka <i>a</i>
              </span>
              <span className="val">{fmt(arm, 2)} m</span>
            </div>
            <input
              type="range"
              min={50}
              max={280}
              step={1}
              value={xb - xa}
              aria-label="Juft kuch yelkasi"
              onChange={(e) => setXb(xa + Number(e.target.value))}
            />
          </div>

          <p className="drag-tip">
            Moment markazini <i>O</i> ixtiyoriy joyga suring — momentlar
            yig&apos;indisi o&apos;zgarmasligini kuzating
          </p>
        </div>

        <div>
          <SimFrame
            caption="Juft kuch"
            note="Teng, parallel, qarama-qarshi yo'nalgan ikkita kuch"
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={grab === "markaz"}
                  onClick={() => setGrab("markaz")}
                >
                  Moment markazi
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={grab === "yelka"}
                  onClick={() => setGrab("yelka")}
                >
                  Yelka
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
              aria-label="Juft kuch, yelka va moment markazi"
            >
              <Paper id={uid} w={W} h={H} />

              {/* ta'sir chiziqlari */}
              <line x1={xa} y1={20} x2={xa} y2={320} stroke={C.ink40} strokeWidth={1.2} strokeDasharray="6 5" />
              <line x1={xb} y1={20} x2={xb} y2={320} stroke={C.ink40} strokeWidth={1.2} strokeDasharray="6 5" />

              {/* jism */}
              <line x1={xa} y1={YA} x2={xb} y2={YA} stroke={C.ink60} strokeWidth={7} strokeOpacity={0.18} strokeLinecap="round" />

              {/* yelka o'lchami */}
              <line x1={xa} y1={YA + 46} x2={xb} y2={YA + 46} stroke={C.result} strokeWidth={2} />
              <line x1={xa} y1={YA + 40} x2={xa} y2={YA + 52} stroke={C.result} strokeWidth={1.4} />
              <line x1={xb} y1={YA + 40} x2={xb} y2={YA + 52} stroke={C.result} strokeWidth={1.4} />
              <MathLabel x={(xa + xb) / 2} y={YA + 66} base="a" color="result" />

              {/* kuchlar */}
              <Arrow svgId={uid} x1={xa} y1={YA} x2={xa} y2={YA - fLen} color="force" width={3} />
              <MathLabel x={xa - 22} y={YA - fLen + 22} base="F" color="force" size={17} />

              <Arrow svgId={uid} x1={xb} y1={YA} x2={xb} y2={YA + fLen} color="force" width={3} />
              <MathLabel x={xb + 24} y={YA + fLen - 22} base="F" sub="′" color="force" size={17} />

              <circle cx={xa} cy={YA} r={4.5} fill={C.ink} />
              <circle cx={xb} cy={YA} r={4.5} fill={C.ink} />
              <MathLabel x={xa - 20} y={YA + 20} base="A" size={15} />
              <MathLabel x={xb + 20} y={YA - 20} base="B" size={15} />

              {/* alohida yelkalar — O ga nisbatan */}
              <line x1={ox} y1={oy} x2={xa} y2={oy} stroke={C.reaction} strokeWidth={1.4} strokeDasharray="3 3" />
              <line x1={ox} y1={oy} x2={xb} y2={oy} stroke={C.reaction} strokeWidth={1.4} strokeDasharray="3 3" />

              {/* aylanish yo'nalishi */}
              {Math.abs(M) > 0.1 && (
                <>
                  <path
                    d={
                      M > 0
                        ? `M${ox + mR} ${oy} A${mR} ${mR} 0 1 0 ${ox} ${oy - mR}`
                        : `M${ox} ${oy - mR} A${mR} ${mR} 0 1 1 ${ox + mR} ${oy}`
                    }
                    fill="none"
                    stroke={C.reaction}
                    strokeWidth={2.6}
                    markerEnd={`url(#${uid}-arrow-reaction)`}
                  />
                  <MathLabel x={ox - mR - 20} y={oy + mR - 4} base="M" color="reaction" />
                </>
              )}

              {/* moment markazi */}
              <circle cx={ox} cy={oy} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <MathLabel x={ox + 20} y={oy + 20} base="O" size={16} />

              {/* tutqich */}
              <circle cx={hx} cy={hy} r={20} fill={C.ink} fillOpacity={dragging ? 0.1 : 0.04} style={{ cursor: "grab" }} />
              <circle cx={hx} cy={hy} r={11} fill="#fff" stroke={C.ink} strokeWidth={2} style={{ cursor: "grab" }} />
              <path d={`M${hx - 4} ${hy} h8 M${hx} ${hy - 4} v8`} stroke={C.ink60} strokeWidth={1.6} />
            </svg>
          </SimFrame>

          <Readout
            items={[
              {
                key: "m1",
                label: <><i>M</i><sub>O</sub>(<i>F</i>)</>,
                value: `${fmt(M1, 1)} N·m`,
              },
              {
                key: "m2",
                label: <><i>M</i><sub>O</sub>(<i>F</i>′)</>,
                value: `${fmt(M2, 1)} N·m`,
              },
              {
                key: "m",
                label: "Yig'indi",
                value: `${fmt(M, 1)} N·m`,
              },
            ]}
          />

          <StateNote tone="result">
            <b>Moment markazdan bog&apos;liq emas.</b> <i>O</i> nuqtani
            surganingizda har bir kuchning momenti alohida o&apos;zgaradi,
            lekin ularning yig&apos;indisi doim{" "}
            <i>M</i> = <i>F</i> · <i>a</i> = {fmt(Math.abs(M), 1)} N·m bo&apos;lib
            qoladi. Shu sababli juft kuch momentini biror nuqtaga bog&apos;lash
            shart emas — u <b>erkin vektor</b> hisoblanadi.
          </StateNote>
        </div>
      </div>
    </div>
  );
}
