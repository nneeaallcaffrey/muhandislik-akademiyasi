/**
 * Murabbiy suhbati — Anthropic Messages API'ga oqimli (streaming) ko'prik.
 *
 * Javob NDJSON ko'rinishida qaytadi: har satr bitta `TutorStreamEvent`.
 * Oqim boshlangandan keyin HTTP status kodini o'zgartirib bo'lmaydi, shuning
 * uchun xatolar ham hodisa sifatida yuboriladi.
 */

import Anthropic from "@anthropic-ai/sdk";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/lib/curriculum";
import { buildSystemPrompt, isTutorLevel } from "@/lib/tutor/prompt";
import { loadLessonContext } from "@/lib/tutor/lesson-context";
import {
  MAX_MESSAGES,
  MAX_MESSAGE_CHARS,
  MAX_TOTAL_CHARS,
  type TutorErrorCode,
  type TutorRequest,
  type TutorStreamEvent,
} from "@/lib/tutor/protocol";

// Anthropic SDK va fayl tizimi kerak — Edge emas, Node ish vaqti.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = "claude-opus-5";

/* Suhbat paneli uchun ataylab past chegara: javob bir nechta ekran
   bo'lishi kerak emas, va bu xarajatning yuqori chegarasi ham. */
const MAX_TOKENS = 8_000;

function parseRequest(body: unknown): TutorRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = body as Record<string, unknown>;

  if (!hasLocale(routing.locales, raw.locale)) return null;
  const locale = raw.locale as Locale;

  if (!Array.isArray(raw.messages)) return null;
  if (raw.messages.length === 0 || raw.messages.length > MAX_MESSAGES) {
    return null;
  }

  const messages: TutorRequest["messages"] = [];
  let total = 0;

  for (const item of raw.messages) {
    if (typeof item !== "object" || item === null) return null;
    const { role, content } = item as Record<string, unknown>;
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;

    const text = content.trim();
    if (text.length === 0 || text.length > MAX_MESSAGE_CHARS) return null;

    total += text.length;
    if (total > MAX_TOTAL_CHARS) return null;

    messages.push({ role, content: text });
  }

  // Model faqat foydalanuvchi savoliga javob beradi.
  if (messages[0].role !== "user") return null;
  if (messages[messages.length - 1].role !== "user") return null;

  const level = isTutorLevel(raw.level) ? raw.level : undefined;
  const subject = typeof raw.subject === "string" ? raw.subject : undefined;
  const topic = typeof raw.topic === "string" ? raw.topic : undefined;

  return { locale, level, subject, topic, messages };
}

function encodeEvent(event: TutorStreamEvent) {
  return new TextEncoder().encode(`${JSON.stringify(event)}\n`);
}

function errorResponse(code: TutorErrorCode, status: number) {
  return Response.json({ error: code }, { status });
}

/** Anthropic xatosini panel tushunadigan kodga aylantiradi. */
function classifyError(error: unknown): TutorErrorCode {
  if (error instanceof Anthropic.AuthenticationError) return "no_api_key";
  if (error instanceof Anthropic.RateLimitError) return "rate_limit";
  return "upstream";
}

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return errorResponse("no_api_key", 503);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("invalid_request", 400);
  }

  const parsed = parseRequest(body);
  if (!parsed) return errorResponse("invalid_request", 400);

  const { locale, level, subject, topic, messages } = parsed;

  const lesson =
    subject && topic
      ? await loadLessonContext(locale, subject, topic)
      : undefined;

  const client = new Anthropic({ apiKey });

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    // Model rad etsa, so'rov o'sha chaqiruv ichida zaxira modelda takrorlanadi.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: buildSystemPrompt({ locale, level, lesson }),
    messages,
  });

  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(
              encodeEvent({ type: "delta", text: event.delta.text })
            );
          }
        }

        const final = await stream.finalMessage();
        controller.enqueue(
          encodeEvent(
            final.stop_reason === "refusal"
              ? { type: "error", code: "refusal" }
              : { type: "done" }
          )
        );
      } catch (error) {
        // Foydalanuvchi oqimni to'xtatgan bo'lsa, xato ko'rsatishning hojati yo'q.
        if (!(error instanceof Anthropic.APIUserAbortError)) {
          console.error("[tutor]", error);
          controller.enqueue(
            encodeEvent({ type: "error", code: classifyError(error) })
          );
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body$, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
