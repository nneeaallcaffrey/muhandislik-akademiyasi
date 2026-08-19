/**
 * Mashq javoblarini tekshirish.
 *
 * QOIDA: bu faylda React yo'q — faqat toza mantiq.
 * Testlash oson va uch tilda ham bir xil ishlaydi.
 */

export type Verdict = "empty" | "invalid" | "correct" | "close" | "wrong";

export type NumericCheck = {
  verdict: Verdict;
  /** Kiritilgan qiymat, tahlil qilingan holda */
  value: number | null;
  /** Nisbiy xato, foizda — yaqin javoblarni ajratish uchun */
  errorPercent: number | null;
};

/**
 * Matnni songa aylantiradi.
 * O'zbek va rus yozuvida kasr ajratgichi vergul bo'lishi mumkin,
 * shuning uchun ikkalasi ham qabul qilinadi.
 */
export function parseNumber(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/\s|\u00A0/g, "")   // bo'sh joy va uzilmas probel
    .replace(",", ".");
  if (cleaned === "") return null;
  const v = Number(cleaned);
  return Number.isFinite(v) ? v : null;
}

/**
 * Sonli javobni tekshiradi.
 *
 * "close" holati muhim: agar javob 10% doirasida bo'lsa, talaba
 * usulni to'g'ri tanlagan, lekin yaxlitlash yoki arifmetikada
 * adashgan. Bunga boshqacha izoh beriladi.
 */
export function checkNumeric(
  raw: string,
  answer: number,
  tolerance = 0.5
): NumericCheck {
  const value = parseNumber(raw);

  if (raw.trim() === "") {
    return { verdict: "empty", value: null, errorPercent: null };
  }
  if (value === null) {
    return { verdict: "invalid", value: null, errorPercent: null };
  }

  const diff = Math.abs(value - answer);
  const errorPercent = answer !== 0 ? (diff / Math.abs(answer)) * 100 : diff;

  if (diff <= tolerance) {
    return { verdict: "correct", value, errorPercent };
  }
  if (errorPercent <= 10) {
    return { verdict: "close", value, errorPercent };
  }
  return { verdict: "wrong", value, errorPercent };
}

/** Sonni o'zbek yozuvida ko'rsatish */
export function show(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "∞";
  return value.toFixed(digits).replace(".", ",");
}
