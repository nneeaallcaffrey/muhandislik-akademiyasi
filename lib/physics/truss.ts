/**
 * Ferma hisobi — tugunlar usuli.
 *
 * QOIDA: React yo'q, faqat toza matematika.
 * Har bir tugun uchun ikkita muvozanat tenglamasi tuziladi va hosil
 * bo'lgan chiziqli sistema Gauss usulida yechiladi.
 */

export type Joint = { id: string; x: number; y: number };
export type Member = { a: string; b: string };

export type Support =
  | { joint: string; kind: "pin" }      // 2 noma'lum
  | { joint: string; kind: "roller" };  // 1 noma'lum, vertikal

export type Load = { joint: string; fx: number; fy: number };

export type TrussResult = {
  /** Sterjen zo'riqishlari; musbat — cho'zilish */
  forces: number[];
  /** Tayanch reaksiyalari */
  reactions: Record<string, { x?: number; y: number }>;
  /** Sistema statik aniqlanadiganmi */
  determinate: boolean;
  ok: boolean;
};

/** Gauss usuli, qism bo'yicha bosh element tanlash bilan */
function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    }
    if (Math.abs(M[piv][col]) < 1e-9) return null;
    [M[col], M[piv]] = [M[piv], M[col]];

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      if (f === 0) continue;
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
    }
  }

  return M.map((row, i) => row[n] / row[i][i as never] ?? 0).map(
    (_, i) => M[i][n] / M[i][i]
  );
}

/**
 * Fermani tugunlar usulida yechadi.
 *
 * Statik aniqlanish sharti: S + R = 2n
 * bu yerda S — sterjenlar soni, R — tayanch reaksiyalari soni,
 * n — tugunlar soni.
 */
export function solveTruss(
  joints: Joint[],
  members: Member[],
  supports: Support[],
  loads: Load[]
): TrussResult {
  const n = joints.length;
  const m = members.length;

  // noma'lumlar: [sterjenlar..., reaksiyalar...]
  const reactionSlots: { joint: string; axis: "x" | "y" }[] = [];
  for (const s of supports) {
    if (s.kind === "pin") {
      reactionSlots.push({ joint: s.joint, axis: "x" });
      reactionSlots.push({ joint: s.joint, axis: "y" });
    } else {
      reactionSlots.push({ joint: s.joint, axis: "y" });
    }
  }

  const unknowns = m + reactionSlots.length;
  const equations = 2 * n;
  const determinate = unknowns === equations;

  if (!determinate) {
    return { forces: [], reactions: {}, determinate: false, ok: false };
  }

  const idx = new Map(joints.map((j, i) => [j.id, i]));
  const A: number[][] = Array.from({ length: equations }, () =>
    new Array(unknowns).fill(0)
  );
  const b = new Array(equations).fill(0);

  // sterjenlar
  members.forEach((mem, k) => {
    const ja = joints[idx.get(mem.a)!];
    const jb = joints[idx.get(mem.b)!];
    const dx = jb.x - ja.x;
    const dy = jb.y - ja.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;

    const ia = idx.get(mem.a)!;
    const ib = idx.get(mem.b)!;

    // a tugunida: sterjen tugunni b tomon tortadi
    A[2 * ia][k] += ux;
    A[2 * ia + 1][k] += uy;
    // b tugunida: teskari
    A[2 * ib][k] -= ux;
    A[2 * ib + 1][k] -= uy;
  });

  // reaksiyalar
  reactionSlots.forEach((r, k) => {
    const i = idx.get(r.joint)!;
    A[2 * i + (r.axis === "x" ? 0 : 1)][m + k] += 1;
  });

  // tashqi yuklar o'ng tomonga
  for (const l of loads) {
    const i = idx.get(l.joint);
    if (i === undefined) continue;
    b[2 * i] -= l.fx;
    b[2 * i + 1] -= l.fy;
  }

  const sol = solveLinear(A, b);
  if (!sol) return { forces: [], reactions: {}, determinate, ok: false };

  const forces = sol.slice(0, m);
  const reactions: Record<string, { x?: number; y: number }> = {};
  reactionSlots.forEach((r, k) => {
    const cur = reactions[r.joint] ?? { y: 0 };
    if (r.axis === "x") cur.x = sol[m + k];
    else cur.y = sol[m + k];
    reactions[r.joint] = cur;
  });

  return { forces, reactions, determinate, ok: true };
}

/** Nol sterjenlarni aniqlash uchun chegara */
export const ZERO_TOL = 0.5;
