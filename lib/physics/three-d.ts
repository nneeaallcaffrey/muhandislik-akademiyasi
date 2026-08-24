/**
 * Uch o'lchamli sahnani ikki o'lchamli ekranga proyeksiyalash.
 *
 * QOIDA: React yo'q, tashqi kutubxona yo'q — faqat matematika.
 * Shu tufayli 3D chizmalar ham qolgan simulyatsiyalar bilan bir xil
 * SVG quvurida ishlaydi.
 *
 * Koordinata sistemasi: o'ng qo'l, z o'qi yuqoriga.
 */

export type P3 = { x: number; y: number; z: number };
export type P2 = { x: number; y: number };

export const D = Math.PI / 180;

export type View = {
  /** Gorizontal burilish, gradus */
  azimuth: number;
  /** Ko'tarilish burchagi, gradus */
  elevation: number;
  /** Piksel / birlik */
  scale: number;
  /** Ekran markazi */
  cx: number;
  cy: number;
};

/**
 * Nuqtani ekranga proyeksiyalaydi.
 *
 * Avval z o'qi atrofida azimut bo'yicha buriladi, so'ngra kamera
 * ko'tarilish burchagi hisobga olinadi. Ortografik proyeksiya —
 * parallel chiziqlar parallel qoladi, bu texnik chizmalar uchun
 * perspektivadan qulayroq.
 */
export function project(p: P3, v: View): P2 {
  const a = v.azimuth * D;
  const e = v.elevation * D;

  // z o'qi atrofida burish
  const x1 = p.x * Math.cos(a) - p.y * Math.sin(a);
  const y1 = p.x * Math.sin(a) + p.y * Math.cos(a);
  const z1 = p.z;

  // kamera ko'tarilishi; ekranda y pastga yo'nalgan
  const sx = x1;
  const sy = -(z1 * Math.cos(e) - y1 * Math.sin(e));

  return { x: v.cx + sx * v.scale, y: v.cy + sy * v.scale };
}

/** Chuqurlik — elementlarni to'g'ri tartibda chizish uchun */
export function depth(p: P3, v: View): number {
  const a = v.azimuth * D;
  const e = v.elevation * D;
  const y1 = p.x * Math.sin(a) + p.y * Math.cos(a);
  return y1 * Math.cos(e) + p.z * Math.sin(e);
}

/* ---------- vektor amallari ---------- */

export function add(a: P3, b: P3): P3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function scale(a: P3, k: number): P3 {
  return { x: a.x * k, y: a.y * k, z: a.z * k };
}

export function norm(a: P3): number {
  return Math.hypot(a.x, a.y, a.z);
}

export function unit(a: P3): P3 {
  const n = norm(a) || 1;
  return { x: a.x / n, y: a.y / n, z: a.z / n };
}

export function cross(a: P3, b: P3): P3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function dot(a: P3, b: P3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/**
 * Kuchning o'qqa nisbatan momenti.
 * Radius-vektor r, kuch F, o'q birlik vektori u.
 */
export function momentAboutAxis(r: P3, F: P3, u: P3): number {
  return dot(cross(r, F), unit(u));
}

/** Yo'naltiruvchi kosinuslar, gradusda burchaklar */
export function directionAngles(F: P3): { a: number; b: number; g: number } {
  const n = norm(F) || 1;
  return {
    a: (Math.acos(F.x / n) / D),
    b: (Math.acos(F.y / n) / D),
    g: (Math.acos(F.z / n) / D),
  };
}
