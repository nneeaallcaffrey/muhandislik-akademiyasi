/**
 * Nuqta kinematikasi.
 *
 * QOIDA: React yo'q, faqat toza matematika.
 * Tezlik va tezlanish sonli differensiallash orqali topiladi —
 * bu ixtiyoriy parametrik traektoriya uchun ishlaydi.
 */

export type Vec = { x: number; y: number };
export type Path = (t: number) => Vec;

const H = 1e-4; // differensiallash qadami

export type MotionState = {
  /** Radius-vektor */
  r: Vec;
  /** Tezlik vektori */
  v: Vec;
  /** Tezlanish vektori */
  a: Vec;
  /** Tezlik moduli */
  speed: number;
  /** Urinma tezlanish — tezlik modulining o'zgarishi */
  at: number;
  /** Normal tezlanish — yo'nalishning o'zgarishi */
  an: number;
  /** Egrilik radiusi */
  rho: number;
  /** Urinma birlik vektor */
  tau: Vec;
  /** Normal birlik vektor — egrilik markazi tomon */
  n: Vec;
};

export function motionAt(path: Path, t: number): MotionState {
  const p0 = path(t - H);
  const p1 = path(t);
  const p2 = path(t + H);

  const v: Vec = {
    x: (p2.x - p0.x) / (2 * H),
    y: (p2.y - p0.y) / (2 * H),
  };
  const a: Vec = {
    x: (p2.x - 2 * p1.x + p0.x) / (H * H),
    y: (p2.y - 2 * p1.y + p0.y) / (H * H),
  };

  const speed = Math.hypot(v.x, v.y);
  const tau: Vec =
    speed > 1e-9 ? { x: v.x / speed, y: v.y / speed } : { x: 1, y: 0 };

  // urinma tezlanish — tezlanishning urinma o'qdagi proyeksiyasi
  const at = a.x * tau.x + a.y * tau.y;

  // normal tezlanish — qolgan qism
  const aMag = Math.hypot(a.x, a.y);
  const an = Math.sqrt(Math.max(aMag * aMag - at * at, 0));

  // normal birlik vektor: tezlanishdan urinma tashkil etuvchini ayiramiz
  const nxRaw = a.x - at * tau.x;
  const nyRaw = a.y - at * tau.y;
  const nLen = Math.hypot(nxRaw, nyRaw);
  const n: Vec =
    nLen > 1e-9
      ? { x: nxRaw / nLen, y: nyRaw / nLen }
      : { x: -tau.y, y: tau.x };

  const rho = an > 1e-6 ? (speed * speed) / an : Infinity;

  return { r: p1, v, a, speed, at, an, rho, tau, n };
}

/* ---------- qutb koordinatalari ---------- */

export type PolarState = {
  /** Qutb radiusi */
  rho: number;
  /** Qutb burchagi, radian */
  phi: number;
  /** Radial tezlik */
  vr: number;
  /** Transversal tezlik */
  vp: number;
};

export function polarAt(m: MotionState): PolarState {
  const rho = Math.hypot(m.r.x, m.r.y);
  const phi = Math.atan2(m.r.y, m.r.x);

  const er = rho > 1e-9 ? { x: m.r.x / rho, y: m.r.y / rho } : { x: 1, y: 0 };
  const ep = { x: -er.y, y: er.x };

  return {
    rho,
    phi,
    vr: m.v.x * er.x + m.v.y * er.y,
    vp: m.v.x * ep.x + m.v.y * ep.y,
  };
}

/* ---------- namunaviy traektoriyalar ---------- */

export const PATHS: Record<string, Path> = {
  /** To'g'ri chiziqli tekis harakat */
  "togri-tekis": (t) => ({ x: 1.2 * t - 3, y: 0 }),

  /** To'g'ri chiziqli tekis o'zgaruvchan harakat */
  "togri-tezlanuvchan": (t) => ({ x: 0.22 * t * t - 3, y: 0 }),

  /** Aylana bo'ylab tekis harakat */
  aylana: (t) => ({ x: 2.2 * Math.cos(0.6 * t), y: 2.2 * Math.sin(0.6 * t) }),

  /** Gorizontga burchak ostida otilgan jism */
  parabola: (t) => ({ x: 1.1 * t - 3.2, y: 2.4 * t * 0.55 - 0.36 * t * t }),

  /** Ellips bo'ylab harakat */
  ellips: (t) => ({ x: 3 * Math.cos(0.55 * t), y: 1.6 * Math.sin(0.55 * t) }),
};
