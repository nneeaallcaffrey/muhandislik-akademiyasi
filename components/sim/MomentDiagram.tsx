"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 470;
const H = 340;
const DEG = Math.PI / 180;
const PX = 50; // 50 px = 1 m

/* moment markazi */
const OX = 150;
const OY = 210;

type Sample = {
  id: string;
  nomi: string;
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  izoh: string;
};

const SAMPLES: Sample[] = [
  {
    id: "kalit",
    nomi: "Gayka kaliti",
    ax: 330,
    ay: 210,
    fx: 0,
    fy: -86,
    izoh:
      "Kuch dastaga perpendikulyar qo'yilganda yelka eng katta bo'ladi va " +
      "moment ham eng yuqori qiymatga chiqadi. Shu sababli kalitni har doim " +
      "perpendikulyar tortish tavsiya etiladi.",
  },
  {
    id: "qiya",
    nomi: "Qiya tortish",
    ax: 330,
    ay: 210,
    fx: 62,
    fy: -62,
    izoh:
      "Kuchning moduli o'zgarmasa ham, qiya qo'yilganda yelka qisqaradi. " +
      "Faqat perpendikulyar tashkil etuvchi aylantiradi.",
  },
  {
    id: "nol",
    nomi: "Moment nolga teng",
    ax: 320,
    ay: 210,
    fx: -90,
    fy: 0,
    izoh:
      "Kuchning ta'sir chizig'i moment markazidan o'tsa, yelka nolga teng " +
      "bo'ladi va aylantiruvchi ta'sir yo'qoladi. Bunday kuch jismni " +
      "buramaydi.",
  },
  {
    id: "yaqin",
    nomi: "Qisqa yelka",
    ax: 212,
    ay: 210,
    fx: 0,
    fy: -86,
    izoh:
      "Kuch markazga yaqinlashganda yelka kamayadi. Bir xil kuch bilan " +
      "kichikroq moment hosil bo'ladi — richagning asosiy qoidasi.",
  },
  {
    id: "teskari",
    nomi: "Teskari ishora",
    ax: 330,
    ay: 210,
    fx: 0,
    fy: 86,
    izoh:
      "Kuch yo'nalishi teskari bo'lganda moment ishorasi ham almashadi: " +
      "soat strelkasiga teskari aylanish musbat, soat strelkasi bo'ylab " +
      "manfiy deb qabul qilingan.",
  },
];

/**
 * Kuchning nuqtaga nisbatan momenti.
 *
 * Yelka — perpendikulyar masofa — chizmada punktir bilan ko'rsatiladi.
 * Kuchni ta'sir chizig'i bo'ylab surganda yelka o'zgarmaydi: bu moment
 * kuchning sirpanuvchi vektor ekaniga bog'liq emasligini ko'rsatadi.
 */
export default function MomentDiagram() {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [ax, setAx] = useState(330);
  const [ay, setAy] = useState(210);
  const [fx, setFx] = useState(0);
  const [fy, setFy] = useState(-86);
  const [grab, setGrab] = useState<"nuqta" | "kuch">("kuch");
  const [active, setActive] = useState<string | null>("kalit");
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
      setAx(Math.max(OX + 20, Math.min(430, x)));
      setAy(Math.max(60, Math.min(300, y)));
    } else {
      setFx(Math.max(-110, Math.min(110, x - ax)));
      setFy(Math.max(-110, Math.min(110, y - ay)));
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

  /* ---------- fizika ----------
     Ekranda y pastga yo'nalgan, shuning uchun haqiqiy koordinatalarga
     o'tkazamiz: ry = -(ay - OY), Fy = -fy.
     M = rx·Fy − ry·Fx,  musbat — soat strelkasiga teskari.        */
  const rx = (ax - OX) / PX;
  const ry = -(ay - OY) / PX;
  const Fx = fx;
  const Fy = -fy;

  const F = Math.hypot(Fx, Fy);
  const M = rx * Fy - ry * Fx;
  const d = F > 1 ? Math.abs(M) / F : 0;

  /* perpendikulyarning asosi — O dan ta'sir chizig'igacha */
  const ux = F > 1 ? fx / Math.hypot(fx, fy) : 1;
  const uy = F > 1 ? fy / Math.hypot(fx, fy) : 0;
  const t = (OX - ax) * ux + (OY - ay) * uy;
  const px = ax + ux * t;
  const py = ay + uy * t;

  const ccw = M > 0;
  const zero = Math.abs(M) < 0.15;

  const sample = SAMPLES.find((s) => s.id === active);
  const hx = grab === "nuqta" ? ax : ax + fx;
  const hy = grab === "nuqta" ? ay : ay + fy;

  const mR = 30 + Math.min(Math.abs(M) * 7, 34);

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Namunaviy holatlar</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="btn"
                aria-pressed={active === s.id}
                onClick={() => {
                  setAx(s.ax);
                  setAy(s.ay);
                  setFx(s.fx);
                  setFy(s.fy);
                  setActive(s.id);
                }}
              >
                {s.nomi}
              </button>
            ))}
          </div>
          <p className="drag-tip">
            Oq doirani torting: kuch yo&apos;nalishini burish yoki
            qo&apos;yilish nuqtasini surish
          </p>
        </div>

        <div>
          <SimFrame
            caption="Kuchning nuqtaga nisbatan momenti"
            note="Punktir — ta'sir chizig'i, yashil — yelka"
            toolbar={
              <div className="seg">
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={grab === "kuch"}
                  onClick={() => setGrab("kuch")}
                >
                  Kuch yo&apos;nalishi
                </button>
                <button
                  type="button"
                  className="seg-btn"
                  aria-pressed={grab === "nuqta"}
                  onClick={() => setGrab("nuqta")}
                >
                  Qo&apos;yilish nuqtasi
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
              aria-label="Kuch momenti, yelka va aylanish yo'nalishi"
            >
              <Paper id={uid} w={W} h={H} />

              {/* jism — dasta */}
              <line
                x1={OX}
                y1={OY}
                x2={ax}
                y2={ay}
                stroke={C.ink60}
                strokeWidth={7}
                strokeOpacity={0.18}
                strokeLinecap="round"
              />

              {/* ta'sir chizig'i */}
              {F > 1 && (
                <line
                  x1={ax - ux * 300}
                  y1={ay - uy * 300}
                  x2={ax + ux * 300}
                  y2={ay + uy * 300}
                  stroke={C.ink40}
                  strokeWidth={1.2}
                  strokeDasharray="6 5"
                />
              )}

              {/* yelka */}
              {!zero && F > 1 && (
                <>
                  <line
                    x1={OX}
                    y1={OY}
                    x2={px}
                    y2={py}
                    stroke={C.result}
                    strokeWidth={2.2}
                  />
                  <MathLabel
                    x={(OX + px) / 2 + 16}
                    y={(OY + py) / 2 - 16}
                    base="d"
                    color="result"
                  />
                  {/* to'g'ri burchak belgisi */}
                  <path
                    d={`M${px - ux * 11 - uy * 11} ${py - uy * 11 + ux * 11} l${ux * 11} ${uy * 11} l${uy * 11} ${-ux * 11}`}
                    fill="none"
                    stroke={C.result}
                    strokeWidth={1.3}
                  />
                </>
              )}

              {/* aylanish yo'nalishi */}
              {!zero && (
                <>
                  <path
                    d={
                      ccw
                        ? `M${OX + mR} ${OY} A${mR} ${mR} 0 1 0 ${OX} ${OY - mR}`
                        : `M${OX} ${OY - mR} A${mR} ${mR} 0 1 1 ${OX + mR} ${OY}`
                    }
                    fill="none"
                    stroke={C.reaction}
                    strokeWidth={2.6}
                    markerEnd={`url(#${uid}-arrow-reaction)`}
                  />
                  <MathLabel
                    x={OX - mR - 20}
                    y={OY + mR - 6}
                    base="M"
                    sub="O"
                    color="reaction"
                  />
                </>
              )}

              {/* kuch */}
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
                    x={ax + fx * 0.6 - uy * 24}
                    y={ay + fy * 0.6 + ux * 24}
                    base="F"
                    color="force"
                    size={18}
                  />
                </>
              )}

              {/* nuqtalar */}
              <circle cx={ax} cy={ay} r={5} fill={C.ink} />
              <MathLabel x={ax + 20} y={ay + 18} base="A" size={15} />
              <circle cx={OX} cy={OY} r={6} fill="#fff" stroke={C.ink} strokeWidth={2.4} />
              <MathLabel x={OX - 22} y={OY + 20} base="O" size={16} />

              {zero && (
                <PlainLabel x={OX + 100} y={OY + 52} size={14} color="force">
                  yelka nolga teng
                </PlainLabel>
              )}

              {/* tutqich */}
              <circle cx={hx} cy={hy} r={20} fill={C.ink} fillOpacity={dragging ? 0.1 : 0.04} style={{ cursor: "grab" }} />
              <circle cx={hx} cy={hy} r={11} fill="#fff" stroke={C.ink} strokeWidth={2} style={{ cursor: "grab" }} />
              <path d={`M${hx - 4} ${hy} h8 M${hx} ${hy - 4} v8`} stroke={C.ink60} strokeWidth={1.6} />
            </svg>
          </SimFrame>

          <Readout
            items={[
              { key: "f", label: <>Kuch <i>F</i></>, value: `${fmt(F, 0)} N` },
              { key: "d", label: <>Yelka <i>d</i></>, value: `${fmt(d, 2)} m` },
              {
                key: "m",
                label: <>Moment <i>M</i><sub>O</sub></>,
                value: `${fmt(M, 1)} N·m`,
              },
            ]}
          />

          {sample ? (
            <StateNote tone={zero ? "force" : "reaction"}>
              <b>{sample.nomi}.</b> {sample.izoh}
            </StateNote>
          ) : zero ? (
            <StateNote tone="force">
              <b>Moment nolga teng.</b> Kuchning ta&apos;sir chizig&apos;i{" "}
              <i>O</i> nuqtadan o&apos;tmoqda, demak yelka nol va aylantiruvchi
              ta&apos;sir yo&apos;q.
            </StateNote>
          ) : (
            <StateNote tone="reaction">
              <b>{ccw ? "Musbat moment" : "Manfiy moment"}.</b> Aylanish{" "}
              {ccw ? "soat strelkasiga teskari" : "soat strelkasi bo'ylab"}{" "}
              yo&apos;nalgan. Moment kuch moduli va yelkaning
              ko&apos;paytmasiga teng:{" "}
              <i>M</i><sub>O</sub> = ± <i>F</i> · <i>d</i>. Kuchni
              ta&apos;sir chizig&apos;i bo&apos;ylab surganda yelka
              o&apos;zgarmaydi — moment ham o&apos;zgarmaydi.
            </StateNote>
          )}
        </div>
      </div>
    </div>
  );
}
