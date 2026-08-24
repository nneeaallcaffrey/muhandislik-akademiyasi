"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { Paper, Arrow, MathLabel, PlainLabel, C } from "./svg";
import { StateNote, SimFrame, Readout } from "./ParamPanel";
import { fmt } from "@/lib/physics/statics";

const W = 440;
const H = 320;
const DEG = Math.PI / 180;

type Kind = "sirt" | "ip" | "sterjen" | "rolik" | "sharnir" | "qistirma";

const MENU: { id: Kind; nomi: string }[] = [
  { id: "sirt", nomi: "Silliq sirt" },
  { id: "ip", nomi: "Arqonga osilgan jism" },
  { id: "sterjen", nomi: "Ideal sterjen" },
  { id: "rolik", nomi: "Qo'zg'aluvchi sharnirli tayanch" },
  { id: "sharnir", nomi: "Qo'zg'almas sharnirli tayanch" },
  { id: "qistirma", nomi: "Qotirib mahkamlangan sterjen" },
];

/* ============================================================
   TORTISH
   ============================================================ */

function useDrag(onMove: (x: number, y: number) => void) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const toSvg = (e: PointerEvent) => {
    const svg = ref.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  };

  return {
    ref,
    dragging,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        setDragging(true);
        const p = toSvg(e);
        if (p) onMove(p.x, p.y);
      },
      onPointerMove: (e: PointerEvent) => {
        if (!dragging) return;
        const p = toSvg(e);
        if (p) onMove(p.x, p.y);
      },
      onPointerUp: () => setDragging(false),
      onPointerCancel: () => setDragging(false),
    },
  };
}

function Handle({ x, y, r = 13, active }: { x: number; y: number; r?: number; active: boolean }) {
  return (
    <>
      <circle cx={x} cy={y} r={r + 9} fill={C.ink} fillOpacity={active ? 0.1 : 0.04} style={{ cursor: "grab" }} />
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={C.ink} strokeWidth={2} style={{ cursor: "grab" }} />
      <path d={`M${x - 5} ${y} h10 M${x} ${y - 5} v10`} stroke={C.ink60} strokeWidth={1.6} />
    </>
  );
}

function hatch(x0: number, x1: number, y: number, up = false, step = 13) {
  const out = [];
  for (let x = x0; x < x1; x += step) {
    out.push(<line key={x} x1={x} y1={y} x2={x - 7} y2={up ? y - 8 : y + 8} stroke={C.ink40} strokeWidth={1} />);
  }
  return out;
}

function Toggle({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.id} type="button" className="seg-btn" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ============================================================
   ASOSIY
   ============================================================ */

export default function SupportTypes({ initial = "sirt" }: { initial?: Kind }) {
  const [pick, setPick] = useState<Kind>(initial);

  return (
    <div className="sim">
      <div className="cols">
        <div className="panel">
          <h5>Bog&apos;lanish turi</h5>
          <div className="presets" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            {MENU.map((m) => (
              <button key={m.id} type="button" className="btn" aria-pressed={pick === m.id} onClick={() => setPick(m.id)}>
                {m.nomi}
              </button>
            ))}
          </div>
          <p className="drag-tip">Sxemadagi oq doirani sichqoncha bilan torting</p>
        </div>

        <div>
          {pick === "sirt" && <SirtScene />}
          {pick === "ip" && <IpScene />}
          {pick === "sterjen" && <SterjenScene />}
          {pick === "rolik" && <RolikScene />}
          {pick === "sharnir" && <SharnirScene />}
          {pick === "qistirma" && <QistirmaScene />}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   1. SILLIQ SIRT

   Yoy SVG "A" komandasi bilan emas, nuqtalar bo'yicha chiziladi —
   shunda sweep bayrog'i chalkashligi umuman qolmaydi va botiq
   sirtning ichki tomoni ham to'g'ri ko'rinadi.
   ============================================================ */

function SirtScene() {
  const uid = useId().replace(/:/g, "");
  const G = 80;
  const cx = 220;
  const R = 168;
  const ball = 26;

  const [convex, setConvex] = useState(false);
  const [theta, setTheta] = useState(-20);
  const [gap, setGap] = useState(0);

  // botiq: markaz tepada, shar ichida
  // qavariq: markaz pastda, shar ustida
  const cy = convex ? 292 : 30;
  const s = convex ? -1 : 1;

  const drag = useDrag((x, y) => {
    const dx = x - cx;
    const dyReal = y - cy;
    const d = Math.hypot(dx, dyReal) || 1;
    // burchak: markazdan sirtga qarab yo'nalish
    const t = Math.atan2(dx, s * dyReal) / DEG;
    setTheta(Math.max(-62, Math.min(62, t)));
    setGap(Math.max(0, Math.min(60, d - (R + ball))));
  });

  const touching = gap < 6;
  const N = touching ? G * Math.cos(theta * DEG) : 0;

  const rr = R + ball + gap;
  const bx = cx + rr * Math.sin(theta * DEG);
  const by = cy + s * rr * Math.cos(theta * DEG);

  // normal — markazdan sharga qarab (sirtdan tashqariga)
  const nx = Math.sin(theta * DEG);
  const ny = s * Math.cos(theta * DEG);
  const nLen = 92 * (N / G);

  /** Yoyni nuqtalar bo'yicha chizamiz */
  const arcPath = (r: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const a = (-64 + (i * 128) / 60) * DEG;
      const px = cx + r * Math.sin(a);
      const py = cy + s * r * Math.cos(a);
      pts.push(`${i === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <>
      <SimFrame
        caption="Silliq sirt"
        note="Sharni sirt bo'ylab suring yoki undan uzing"
        toolbar={
          <Toggle
            value={convex ? "q" : "b"}
            onChange={(v) => {
              setConvex(v === "q");
              setTheta(-20);
              setGap(0);
            }}
            options={[
              { id: "b", label: "Botiq sirt" },
              { id: "q", label: "Qavariq sirt" },
            ]}
          />
        }
      >
        <svg
          ref={drag.ref}
          viewBox={`0 0 ${W} ${H}`}
          {...drag.handlers}
          style={{ touchAction: "none" }}
          role="img"
          aria-label="Silliq sirtdagi shar va normal reaksiya"
        >
          <Paper id={uid} w={W} h={H} />

          {/* material tomoni — shtrixlash */}
          <path d={arcPath(R)} fill="none" stroke={C.ink} strokeWidth={2.5} />
          <path d={arcPath(R - s * 9)} fill="none" stroke={C.ink40} strokeWidth={1} strokeDasharray="2 5" />

          {/* urinma tekislik */}
          {touching && (
            <line
              x1={bx - 72 * ny}
              y1={by + 72 * nx}
              x2={bx + 72 * ny}
              y2={by - 72 * nx}
              stroke={C.grid}
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
          )}

          <circle cx={bx} cy={by} r={ball} fill="#fff" stroke={C.ink} strokeWidth={2} />

          {/* og'irlik */}
          <Arrow svgId={uid} x1={bx} y1={by} x2={bx} y2={by + 76} color="force" width={2.8} />
          <MathLabel x={bx + 20} y={by + 58} base="G" color="force" />

          {/* normal reaksiya — sirtdan tashqariga, ya'ni markazdan sharga */}
          {touching && N > 1 && (
            <>
              <Arrow
                svgId={uid}
                x1={bx}
                y1={by}
                x2={bx + nx * nLen}
                y2={by + ny * nLen}
                color="reaction"
                width={2.8}
              />
              <MathLabel x={bx + nx * nLen + 22 * ny} y={by + ny * nLen - 22 * nx} base="N" color="reaction" />
            </>
          )}

          {!touching && (
            <PlainLabel x={bx} y={by - ball - 24} color="force" size={14}>
              aloqa yo&apos;q
            </PlainLabel>
          )}

          <Handle x={bx} y={by} active={drag.dragging} />
        </svg>
      </SimFrame>

      <Readout
        items={[
          { key: "t", label: <>Burchak <i>θ</i></>, value: `${fmt(Math.abs(theta), 0)}°` },
          { key: "n", label: <>Reaksiya <i>N</i></>, value: `${fmt(N)} N` },
          { key: "u", label: "Noma'lumlar", value: touching ? "1" : "0" },
        ]}
      />

      {touching ? (
        <StateNote tone="reaction">
          <b>Reaksiya sirtga normal bo&apos;ylab.</b> U doim{" "}
          <b>sirtdan tashqariga</b>, ya&apos;ni jism tomon yo&apos;naladi.
          Botiq sirtda shar ichkarida turadi va normal markazdan tashqariga
          chiqadi; qavariq sirtda esa shar tashqarida turadi. Qiyalik ortgan
          sari <i>N</i> = <i>G</i> cos <i>θ</i> kamayadi.
        </StateNote>
      ) : (
        <StateNote tone="force">
          <b>Aloqa uzildi — reaksiya yo&apos;q.</b> Silliq sirt faqat itaradi,
          tortmaydi.
        </StateNote>
      )}
    </>
  );
}

/* ============================================================
   2. EGILUVCHAN BOG'LANISH
   ============================================================ */

function IpScene() {
  const uid = useId().replace(/:/g, "");
  const G = 80;
  const ax = 220;
  const ay = 52;
  const L = 150;

  const [px, setPx] = useState(220);
  const [py, setPy] = useState(202);

  const drag = useDrag((x, y) => {
    setPx(Math.max(60, Math.min(380, x)));
    setPy(Math.max(70, Math.min(280, y)));
  });

  const dx = px - ax;
  const dy = py - ay;
  const d = Math.hypot(dx, dy) || 1;
  const taut = d >= L - 2;

  const bx = taut ? ax + (dx / d) * L : px;
  const by = taut ? ay + (dy / d) * L : py;

  const alpha = Math.atan2(bx - ax, by - ay) / DEG;
  const T = taut ? G / Math.cos(alpha * DEG) : 0;
  const Fh = taut ? G * Math.tan(alpha * DEG) : 0;

  const len = Math.hypot(bx - ax, by - ay) || 1;
  const ux = (bx - ax) / len;
  const uy = (by - ay) / len;
  const tLen = 30 + (86 * Math.min(T / G, 2.4)) / 2.4;

  return (
    <>
      <SimFrame caption="Egiluvchan bog'lanish" note="Yukni yon tomonga torting yoki yuqoriga ko'taring">
        <svg
          ref={drag.ref}
          viewBox={`0 0 ${W} ${H}`}
          {...drag.handlers}
          style={{ touchAction: "none" }}
          role="img"
          aria-label="Ipga osilgan yuk va ipdagi taranglik"
        >
          <Paper id={uid} w={W} h={H} />

          <line x1={110} y1={ay} x2={330} y2={ay} stroke={C.ink} strokeWidth={2.5} />
          {hatch(118, 336, ay, true)}
          <circle cx={ax} cy={ay} r={4.5} fill={C.ink} />

          {taut ? (
            <line x1={ax} y1={ay} x2={bx} y2={by} stroke={C.ink60} strokeWidth={1.8} />
          ) : (
            <path
              d={`M${ax} ${ay} Q${(ax + bx) / 2 - 26} ${(ay + by) / 2 + 30} ${bx} ${by}`}
              fill="none"
              stroke={C.ink40}
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          )}

          <rect x={bx - 26} y={by} width={52} height={40} fill="#fff" stroke={C.ink} strokeWidth={2} />

          {taut && (
            <>
              <Arrow svgId={uid} x1={bx} y1={by} x2={bx - ux * tLen} y2={by - uy * tLen} color="reaction" width={2.8} />
              <MathLabel x={bx - ux * tLen - 20 * uy} y={by - uy * tLen + 20 * ux} base="T" color="reaction" />
            </>
          )}

          <Arrow svgId={uid} x1={bx} y1={by + 40} x2={bx} y2={by + 96} color="force" width={2.6} />
          <MathLabel x={bx + 20} y={by + 76} base="G" color="force" />

          {taut && Math.abs(Fh) > 2 && (
            <>
              <Arrow
                svgId={uid}
                x1={bx}
                y1={by + 20}
                x2={bx + Math.sign(Fh) * (30 + Math.min(Math.abs(Fh), 120) * 0.5)}
                y2={by + 20}
                color="force"
                width={2.2}
                opacity={0.55}
              />
              <MathLabel x={bx + Math.sign(Fh) * 62} y={by + 4} base="F" color="force" size={15} />
            </>
          )}

          {!taut && (
            <PlainLabel x={bx} y={by - 26} color="force" size={14}>
              ip bo&apos;sh
            </PlainLabel>
          )}

          <Handle x={bx} y={by + 20} active={drag.dragging} />
        </svg>
      </SimFrame>

      <Readout
        items={[
          { key: "a", label: <>Og&apos;ish <i>α</i></>, value: `${fmt(Math.abs(alpha), 0)}°` },
          { key: "t", label: <>Taranglik <i>T</i></>, value: `${fmt(T)} N` },
          { key: "r", label: <><i>T</i> / <i>G</i></>, value: taut ? fmt(T / G, 2) : "—" },
        ]}
      />

      {taut ? (
        <StateNote tone="reaction">
          <b>Reaksiya ip bo&apos;ylab, tayanch tomon.</b> Og&apos;ish ortgan
          sari <i>T</i> = <i>G</i> / cos <i>α</i> o&apos;sadi va u har doim
          yuk og&apos;irligidan katta bo&apos;ladi.
        </StateNote>
      ) : (
        <StateNote tone="force">
          <b>Ip bo&apos;shadi — taranglik nolga teng.</b> Ip faqat
          cho&apos;zilishga ishlaydi, siqilishga qarshilik ko&apos;rsata
          olmaydi.
        </StateNote>
      )}
    </>
  );
}

/* ============================================================
   3. IDEAL STERJEN

   TUZATISH: zo'riqish ishorasi. Tugun muvozanatda bo'lishi uchun
   sterjen kuchi qo'yilgan kuchning o'qdagi proyeksiyasini qoplashi
   kerak. Sterjen o'qi bo'ylab birlik vektor u (devordan tugunga)
   bo'lsa, cho'zilishda sterjen tugunni devor tomon TORTADI.

       S = F · u        S > 0 → cho'zilish
                        S < 0 → siqilish
   ============================================================ */

function SterjenScene() {
  const uid = useId().replace(/:/g, "");
  const wx = 90;
  const wy = 250;
  const nx0 = 300;
  const ny0 = 110;

  const [fx, setFx] = useState(78);
  const [fy, setFy] = useState(-52);

  const drag = useDrag((x, y) => {
    setFx(Math.max(-110, Math.min(110, x - nx0)));
    setFy(Math.max(-110, Math.min(110, y - ny0)));
  });

  // sterjen o'qi bo'ylab birlik vektor: devordan tugunga
  const ax = nx0 - wx;
  const ay = ny0 - wy;
  const aLen = Math.hypot(ax, ay);
  const ux = ax / aLen;
  const uy = ay / aLen;

  // ekran y pastga — haqiqiy kuch (fx, −fy)
  const S = (fx * ux + -fy * -uy) * 0.62;
  const tension = S > 0;

  const sLen = Math.min(Math.abs(S), 90) + 24;
  // cho'zilgan sterjen tugunni devor tomon tortadi
  const sx = tension ? -ux : ux;
  const sy = tension ? -uy : uy;

  return (
    <>
      <SimFrame caption="Ideal sterjen" note="Tugundagi kuchni burang — zo'riqish ishorasi o'zgaradi">
        <svg
          ref={drag.ref}
          viewBox={`0 0 ${W} ${H}`}
          {...drag.handlers}
          style={{ touchAction: "none" }}
          role="img"
          aria-label="Ideal sterjen va undagi zo'riqish"
        >
          <Paper id={uid} w={W} h={H} />

          <line x1={54} y1={wy} x2={130} y2={wy} stroke={C.ink} strokeWidth={2.5} />
          {hatch(60, 136, wy)}

          <line
            x1={wx - ux * 40}
            y1={wy - uy * 40}
            x2={nx0 + ux * 70}
            y2={ny0 + uy * 70}
            stroke={C.grid}
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />

          <line x1={wx} y1={wy} x2={nx0} y2={ny0} stroke={tension ? C.reaction : C.force} strokeWidth={5} strokeOpacity={0.28} />
          <line x1={wx} y1={wy} x2={nx0} y2={ny0} stroke={C.ink60} strokeWidth={2.4} />
          <circle cx={wx} cy={wy} r={5} fill="#fff" stroke={C.ink} strokeWidth={2} />
          <circle cx={nx0} cy={ny0} r={5} fill="#fff" stroke={C.ink} strokeWidth={2} />

          <Arrow svgId={uid} x1={nx0} y1={ny0} x2={nx0 + fx} y2={ny0 + fy} color="force" width={2.8} />
          <MathLabel x={nx0 + fx * 1.2 + 10} y={ny0 + fy * 1.2 - 10} base="F" color="force" />

          {Math.abs(S) > 2 && (
            <>
              <Arrow svgId={uid} x1={nx0} y1={ny0} x2={nx0 + sx * sLen} y2={ny0 + sy * sLen} color="reaction" width={2.8} />
              <MathLabel x={nx0 + sx * sLen + 20 * uy} y={ny0 + sy * sLen - 20 * ux} base="S" color="reaction" />
            </>
          )}

          <PlainLabel x={nx0 + 74} y={ny0 + 34} size={13} anchor="start">
            {Math.abs(S) < 2 ? "zo'riqish yo'q" : tension ? "cho'zilish" : "siqilish"}
          </PlainLabel>
        </svg>
      </SimFrame>

      <Readout
        items={[
          { key: "s", label: <>Zo&apos;riqish <i>S</i></>, value: `${fmt(S)} N` },
          { key: "i", label: "Turi", value: Math.abs(S) < 2 ? "nol" : tension ? "cho'zilish" : "siqilish" },
          { key: "u", label: "Noma'lumlar", value: "1" },
        ]}
      />

      <StateNote tone={tension ? "reaction" : "force"}>
        <b>Reaksiya sterjen o&apos;qi bo&apos;ylab.</b> Kuch tugunni devordan
        uzoqlashtirsa, sterjen <b>cho&apos;ziladi</b> va tugunni devor tomon
        tortadi. Kuch tugunni devor tomon itarsa, sterjen{" "}
        <b>siqiladi</b> va tugunni tashqariga itaradi. Kuch o&apos;qqa
        perpendikulyar bo&apos;lganda <i>S</i> = 0.
      </StateNote>
    </>
  );
}

/* ============================================================
   4. ROLIKLI TAYANCH

   TUZATISH: normal vektor. Sirt tilt burchagiga burilgan bo'lsa,
   uning yo'naltiruvchi vektori (cos t, sin t) ekranda. Unga
   perpendikulyar va yuqoriga qaragan normal:

       n = (sin t, −cos t)

   Ilgari nx ishorasi teskari yozilgan edi.
   ============================================================ */

function RolikScene() {
  const uid = useId().replace(/:/g, "");
  const cx = 220;
  const cy = 200;
  const R = 80;

  const [tilt, setTilt] = useState(0);

  const drag = useDrag((x, y) => {
    const t = Math.atan2(y - cy, x - cx) / DEG;
    setTilt(Math.max(-35, Math.min(35, t)));
  });

  const c = Math.cos(tilt * DEG);
  const s = Math.sin(tilt * DEG);

  // sirtga perpendikulyar, yuqoriga
  const nx = s;
  const ny = -c;
  const nLen = 96;

  // sharnir markazi sirt bilan birga buriladi
  const jx = cx + 62 * s;
  const jy = cy - 62 * c;

  return (
    <>
      <SimFrame caption="Rolikli tayanch" note="Tayanch sirtini burang — reaksiya u bilan birga buriladi">
        <svg
          ref={drag.ref}
          viewBox={`0 0 ${W} ${H}`}
          {...drag.handlers}
          style={{ touchAction: "none" }}
          role="img"
          aria-label="Rolikli tayanch va sirtga perpendikulyar reaksiya"
        >
          <Paper id={uid} w={W} h={H} />

          <g transform={`rotate(${tilt} ${cx} ${cy})`}>
            <line x1={cx - 160} y1={cy} x2={cx + 160} y2={cy} stroke={C.ink} strokeWidth={2.5} />
            {hatch(cx - 152, cx + 168, cy)}
            <circle cx={cx - 16} cy={cy - 11} r={11} fill="#fff" stroke={C.ink} strokeWidth={1.8} />
            <circle cx={cx + 16} cy={cy - 11} r={11} fill="#fff" stroke={C.ink} strokeWidth={1.8} />
            <path d={`M${cx} ${cy - 62} L${cx - 38} ${cy - 22} L${cx + 38} ${cy - 22} Z`} fill="#fff" stroke={C.ink} strokeWidth={2} />
            <circle cx={cx} cy={cy - 62} r={5} fill="#fff" stroke={C.ink} strokeWidth={2} />
            <line x1={cx - 76} y1={cy - 62} x2={cx + 76} y2={cy - 62} stroke={C.ink} strokeWidth={3} />
          </g>

          {/* sirtga urinma yo'nalish — siljish erkin */}
          <line
            x1={jx - 100 * c}
            y1={jy - 100 * s}
            x2={jx + 100 * c}
            y2={jy + 100 * s}
            stroke={C.grid}
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />

          <Arrow svgId={uid} x1={jx} y1={jy} x2={jx + nx * nLen} y2={jy + ny * nLen} color="reaction" width={2.8} />
          <MathLabel x={jx + nx * nLen + 24} y={jy + ny * nLen - 4} base="R" color="reaction" />

          <PlainLabel x={jx + 116 * c} y={jy + 116 * s} size={13}>
            siljish erkin
          </PlainLabel>

          <Handle x={jx + 116 * c} y={jy + 116 * s - 22} active={drag.dragging} r={11} />
        </svg>
      </SimFrame>

      <Readout
        items={[
          { key: "q", label: "Sirt qiyaligi", value: `${fmt(Math.abs(tilt), 0)}°` },
          { key: "r", label: <>Reaksiya <i>R</i></>, value: `${fmt(R)} N` },
          { key: "u", label: "Noma'lumlar", value: "1" },
        ]}
      />

      <StateNote tone="reaction">
        <b>Reaksiya sirpanish sirtiga perpendikulyar.</b> Sirt qanday
        burilsa, reaksiya ham u bilan birga buriladi — yo&apos;nalishi har
        doim ma&apos;lum, faqat kattaligi noma&apos;lum. Sirt bo&apos;ylab
        siljish erkin, shuning uchun bu yo&apos;nalishda reaksiya paydo
        bo&apos;lmaydi.
      </StateNote>
    </>
  );
}

/* ============================================================
   5. SHARNIRLI-QO'ZG'ALMAS TAYANCH

   TUZATISH: raqamlar ekran koordinatasidan haqiqiy koordinataga
   o'tkaziladi. Ekranda y pastga, shuning uchun vertikal reaksiya
   Ry_haqiqiy = +fy_ekran.
   ============================================================ */

function SharnirScene() {
  const uid = useId().replace(/:/g, "");
  const px = 220;
  const py = 150;
  const K = 0.7;

  const [fx, setFx] = useState(84);
  const [fy, setFy] = useState(64);

  const drag = useDrag((x, y) => {
    setFx(Math.max(-120, Math.min(120, x - px)));
    setFy(Math.max(-120, Math.min(120, y - py)));
  });

  // ekrandagi chizish uchun
  const rxScreen = -fx;
  const ryScreen = -fy;

  // haqiqiy koordinatada: y yuqoriga musbat
  const RxReal = -fx * K;
  const RyReal = fy * K;

  return (
    <>
      <SimFrame caption="Sharnirli-qo'zg'almas tayanch" note="Kuchni ixtiyoriy yo'nalishga burang">
        <svg
          ref={drag.ref}
          viewBox={`0 0 ${W} ${H}`}
          {...drag.handlers}
          style={{ touchAction: "none" }}
          role="img"
          aria-label="Sharnir reaksiyasining ikkita tashkil etuvchisi"
        >
          <Paper id={uid} w={W} h={H} />

          <line x1={80} y1={276} x2={360} y2={276} stroke={C.ink} strokeWidth={2.5} />
          {hatch(88, 366, 276)}
          <path d={`M${px} ${py} L${px - 44} ${276} L${px + 44} ${276} Z`} fill="#fff" stroke={C.ink} strokeWidth={2} />
          <circle cx={px} cy={py} r={6} fill="#fff" stroke={C.ink} strokeWidth={2} />

          {Math.abs(rxScreen) > 3 && (
            <>
              <Arrow svgId={uid} x1={px} y1={py} x2={px + rxScreen} y2={py} color="reaction" width={2.8} />
              <MathLabel x={px + rxScreen * 0.6} y={py - 20} base="R" sub="x" color="reaction" />
            </>
          )}
          {Math.abs(ryScreen) > 3 && (
            <>
              <Arrow svgId={uid} x1={px} y1={py} x2={px} y2={py + ryScreen} color="reaction" width={2.8} />
              <MathLabel x={px + 24} y={py + ryScreen * 0.6} base="R" sub="y" color="reaction" />
            </>
          )}

          <Arrow svgId={uid} x1={px} y1={py} x2={px + rxScreen} y2={py + ryScreen} color="result" width={2.4} dashed />
          <MathLabel x={px + rxScreen * 1.18} y={py + ryScreen * 1.18} base="R" color="result" size={15} />

          <Arrow svgId={uid} x1={px} y1={py} x2={px + fx} y2={py + fy} color="force" width={2.8} />
          <MathLabel x={px + fx * 1.2 + 8} y={py + fy * 1.2 + 8} base="F" color="force" />

          <Handle x={px + fx} y={py + fy} active={drag.dragging} r={11} />
        </svg>
      </SimFrame>

      <Readout
        items={[
          { key: "x", label: <><i>R</i><sub>x</sub></>, value: `${fmt(RxReal)} N` },
          { key: "y", label: <><i>R</i><sub>y</sub></>, value: `${fmt(RyReal)} N` },
          { key: "u", label: "Noma'lumlar", value: "2" },
        ]}
      />

      <StateNote tone="reaction">
        <b>Reaksiya qo&apos;yilgan kuchga qarama-qarshi.</b> Sharnir har
        qanday yo&apos;nalishdagi siljishga to&apos;sqinlik qiladi, shuning
        uchun reaksiyaning yo&apos;nalishi oldindan noma&apos;lum va u
        ikkita tashkil etuvchiga yoyiladi. Natijaviy reaksiya — yashil
        punktir.
      </StateNote>
    </>
  );
}

/* ============================================================
   6. QISTIRMA
   ============================================================ */

function QistirmaScene() {
  const uid = useId().replace(/:/g, "");
  const wx = 110;
  const by = 150;
  const SCALE = 60;

  const [lx, setLx] = useState(300);
  const [fx, setFx] = useState(0);
  const [fy, setFy] = useState(-64);
  const [grab, setGrab] = useState<"pos" | "dir">("pos");

  const drag = useDrag((x, y) => {
    if (grab === "pos") {
      setLx(Math.max(wx + 40, Math.min(410, x)));
    } else {
      setFx(Math.max(-90, Math.min(90, x - lx)));
      setFy(Math.max(-110, Math.min(-20, y - by)));
    }
  });

  const arm = (lx - wx) / SCALE;
  const Fx = fx;
  const Fy = -fy; // ekranda yuqoriga manfiy
  const Rx = Fx;
  const Ry = Fy;
  const M = Fy * arm;
  const mLen = 26 + Math.min(M / 4, 44);

  return (
    <>
      <SimFrame
        caption="Qistirma"
        note="Yuk o'rnini yoki kuch yo'nalishini o'zgartiring"
        toolbar={
          <Toggle
            value={grab}
            onChange={(v) => setGrab(v as "pos" | "dir")}
            options={[
              { id: "pos", label: "Yuk o'rni" },
              { id: "dir", label: "Kuch yo'nalishi" },
            ]}
          />
        }
      >
        <svg
          ref={drag.ref}
          viewBox={`0 0 ${W} ${H}`}
          {...drag.handlers}
          style={{ touchAction: "none" }}
          role="img"
          aria-label="Konsol balka va qistirma reaksiyalari"
        >
          <Paper id={uid} w={W} h={H} />

          <line x1={wx} y1={30} x2={wx} y2={262} stroke={C.ink} strokeWidth={2.5} />
          {Array.from({ length: 17 }, (_, i) => (
            <line key={i} x1={wx} y1={36 + i * 13} x2={wx - 9} y2={28 + i * 13} stroke={C.ink40} strokeWidth={1} />
          ))}

          <rect x={wx} y={by - 11} width={300} height={22} fill="#fff" stroke={C.ink} strokeWidth={2} />

          <line x1={wx} y1={by + 66} x2={lx} y2={by + 66} stroke={C.ink40} strokeWidth={1} />
          <line x1={wx} y1={by + 60} x2={wx} y2={by + 72} stroke={C.ink40} strokeWidth={1} />
          <line x1={lx} y1={by + 60} x2={lx} y2={by + 72} stroke={C.ink40} strokeWidth={1} />
          <PlainLabel x={(wx + lx) / 2} y={by + 82} size={13}>
            {`L = ${fmt(arm, 2)} m`}
          </PlainLabel>

          <Arrow svgId={uid} x1={lx + fx} y1={by + fy} x2={lx} y2={by} color="force" width={2.8} />
          <MathLabel x={lx + fx - 20} y={by + fy - 6} base="F" color="force" />

          <Arrow svgId={uid} x1={wx} y1={by} x2={wx} y2={by - Math.min(Ry, 100)} color="reaction" width={2.8} />
          <MathLabel x={wx + 26} y={by - Math.min(Ry, 100) * 0.6} base="R" sub="y" color="reaction" />

          {Math.abs(Rx) > 3 && (
            <>
              <Arrow svgId={uid} x1={wx} y1={by} x2={wx + Rx} y2={by} color="reaction" width={2.8} />
              <MathLabel x={wx + Rx * 0.6} y={by + 24} base="R" sub="x" color="reaction" />
            </>
          )}

          <path
            d={`M${wx - mLen} ${by - 6} A${mLen} ${mLen} 0 1 1 ${wx - 6} ${by + mLen}`}
            fill="none"
            stroke={C.reaction}
            strokeWidth={2.6}
            markerEnd={`url(#${uid}-arrow-reaction)`}
          />
          <MathLabel x={wx - mLen - 22} y={by + mLen + 12} base="M" color="reaction" />

          <Handle
            x={grab === "pos" ? lx : lx + fx}
            y={grab === "pos" ? by : by + fy}
            active={drag.dragging}
            r={11}
          />
        </svg>
      </SimFrame>

      <Readout
        items={[
          { key: "x", label: <><i>R</i><sub>x</sub></>, value: `${fmt(Rx)} N` },
          { key: "y", label: <><i>R</i><sub>y</sub></>, value: `${fmt(Ry)} N` },
          { key: "m", label: <>Moment <i>M</i></>, value: `${fmt(M, 0)} N·m` },
        ]}
      />

      <StateNote tone={M > 180 ? "force" : "reaction"}>
        <b>Qistirma uchta noma&apos;lum beradi.</b> Yuk devordan
        uzoqlashgan sari <i>M</i> = <i>F</i> · <i>L</i> chiziqli o&apos;sadi,
        kuch tashkil etuvchilari esa o&apos;zgarmaydi.{" "}
        {Math.abs(Rx) < 3
          ? "Kuch vertikal bo'lgani uchun hozir Rx = 0 — uni ko'rish uchun kuch yo'nalishini burang."
          : "Kuch qiya bo'lgani uchun gorizontal tashkil etuvchi ham paydo bo'ldi."}
      </StateNote>
    </>
  );
}
