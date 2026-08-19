/**
 * Statika hisob funksiyalari.
 *
 * QOIDA: bu faylda React yo'q, DOM yo'q, faqat toza matematika.
 * Sabab:
 *   1. Testlash oson
 *   2. Uch tilda ham bir xil ishlaydi
 *   3. Solver o'z javobini shu funksiyalar bilan tekshiradi
 *
 * ISHORA KONVENSIYASI: x o'ngga musbat, y yuqoriga musbat,
 * burchak musbat x o'qidan soat strelkasiga teskari o'lchanadi.
 */

export const DEG = Math.PI / 180;

export type Force = {
  /** Kattaligi, N */
  magnitude: number;
  /** Burchagi, gradus */
  angle: number;
  /** Belgisi, masalan "F₁" */
  label?: string;
};

export type Vec2 = { x: number; y: number };

/* ---------- proyeksiyalar ---------- */

export function projectX(f: Force): number {
  return f.magnitude * Math.cos(f.angle * DEG);
}

export function projectY(f: Force): number {
  return f.magnitude * Math.sin(f.angle * DEG);
}

export function toVec(f: Force): Vec2 {
  return { x: projectX(f), y: projectY(f) };
}

/* ---------- natijaviy kuch ---------- */

export type Resultant = {
  /** Σ Fx */
  sx: number;
  /** Σ Fy */
  sy: number;
  /** Natijaviy kuchning kattaligi */
  magnitude: number;
  /** Natijaviy kuchning burchagi, 0…360° */
  angle: number;
  /** Muvozanatdami — tolerans doirasida */
  equilibrium: boolean;
};

/**
 * Kesishuvchi kuchlar sistemasining natijaviy kuchi.
 * @param tol muvozanat toleransi, N
 */
export function resultant(forces: Force[], tol = 0.5): Resultant {
  let sx = 0;
  let sy = 0;
  for (const f of forces) {
    sx += projectX(f);
    sy += projectY(f);
  }
  const magnitude = Math.hypot(sx, sy);
  const angle = (Math.atan2(sy, sx) / DEG + 360) % 360;
  return { sx, sy, magnitude, angle, equilibrium: magnitude <= tol };
}

/**
 * Kuch ko'pburchagining tugun nuqtalari.
 * Birinchi nuqta — koordinata boshi, keyingilar kumulyativ yig'indi.
 */
export function polygonPoints(forces: Force[]): Vec2[] {
  const pts: Vec2[] = [{ x: 0, y: 0 }];
  let x = 0;
  let y = 0;
  for (const f of forces) {
    x += projectX(f);
    y += projectY(f);
    pts.push({ x, y });
  }
  return pts;
}

/* ---------- ikkita arqonga osilgan yuk ---------- */

export type TwoRopeInput = {
  /** Yuk og'irligi, N */
  load: number;
  /** Chap arqonning gorizontga nisbatan burchagi, gradus */
  alpha1: number;
  /** O'ng arqonning burchagi, gradus */
  alpha2: number;
};

export type TwoRopeResult = {
  /** Chap arqondagi taranglik, N */
  t1: number;
  /** O'ng arqondagi taranglik, N */
  t2: number;
  /** Eng katta taranglikning yukka nisbati */
  ratio: number;
};

/**
 * Ikkita arqonga osilgan yuk. Tugun uchun muvozanat tenglamalari:
 *
 *   ΣFx = −T₁ cos α₁ + T₂ cos α₂ = 0
 *   ΣFy =  T₁ sin α₁ + T₂ sin α₂ − G = 0
 *
 * Yechim:
 *   T₁ = G cos α₂ / sin(α₁ + α₂)
 *   T₂ = G cos α₁ / sin(α₁ + α₂)
 *
 * Har bir taranglik QARAMA-QARSHI arqonning burchagi bilan belgilanadi:
 * tikroq joylashgan arqon kattaroq kuch qabul qiladi.
 */
export function twoRopes({ load, alpha1, alpha2 }: TwoRopeInput): TwoRopeResult {
  const s = Math.sin((alpha1 + alpha2) * DEG);
  // α₁ + α₂ → 0 yoki 180° bo'lganda sistema statik aniqlanmas holatga o'tadi
  if (Math.abs(s) < 1e-9) {
    return { t1: Infinity, t2: Infinity, ratio: Infinity };
  }
  const t1 = (load * Math.cos(alpha2 * DEG)) / s;
  const t2 = (load * Math.cos(alpha1 * DEG)) / s;
  return { t1, t2, ratio: Math.max(t1, t2) / load };
}

/** Simmetrik holat: T = G / (2 sin α) */
export function symmetricRope(load: number, alpha: number): number {
  const s = Math.sin(alpha * DEG);
  return Math.abs(s) < 1e-9 ? Infinity : load / (2 * s);
}

/* ---------- yordamchi ---------- */

/** Sonni o'zbek yozuvida: kasr ajratgichi vergul */
export function fmt(value: number, digits = 1): string {
  if (!isFinite(value)) return "∞";
  return value.toFixed(digits).replace(".", ",");
}

/** Qiymatni oraliqqa siqish */
export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
