/**
 * Murabbiy paneli bilan /api/tutor o'rtasidagi kelishuv.
 *
 * Bu fayl faqat tiplardan va chegaralardan iborat — server kodi yo'q,
 * shuning uchun uni brauzer komponenti ham import qila oladi.
 *
 * Javob oqimi NDJSON: har bir satr — bitta JSON hodisa.
 */

import type { Locale } from "@/lib/curriculum";
import type { TutorLevel } from "./prompt";

export type TutorMessage = {
  role: "user" | "assistant";
  content: string;
};

export type TutorRequest = {
  locale: Locale;
  level?: TutorLevel;
  /** Dars ochiq bo'lsa — fan va mavzu slug'lari. */
  subject?: string;
  topic?: string;
  messages: TutorMessage[];
};

export type TutorErrorCode =
  /** ANTHROPIC_API_KEY yo'q yoki qabul qilinmadi. */
  | "no_api_key"
  /** So'rov chegaralarga mos kelmadi. */
  | "invalid_request"
  /** Chastota chegarasi yoki band. */
  | "rate_limit"
  /** Model javob berishdan bosh tortdi. */
  | "refusal"
  /** Boshqa har qanday nosozlik. */
  | "upstream";

export type TutorStreamEvent =
  | { type: "delta"; text: string }
  | { type: "done" }
  | { type: "error"; code: TutorErrorCode };

/* ---------- so'rov chegaralari ---------- */

/** Suhbatda saqlanadigan xabarlar soni (savol + javob juftlari). */
export const MAX_MESSAGES = 40;

/** Bitta xabar uzunligi. */
export const MAX_MESSAGE_CHARS = 6_000;

/** Butun suhbat uzunligi. */
export const MAX_TOTAL_CHARS = 60_000;
