/**
 * Dars matnini murabbiy uchun serverda o'qish.
 *
 * Faqat o'quv dasturida ro'yxatdan o'tgan slug'lar qabul qilinadi —
 * shu sababli fayl yo'liga tashqaridan hech narsa qo'shib bo'lmaydi.
 *
 * Fayl `next build` izidan tushib qolmasligi uchun next.config.ts'da
 * `outputFileTracingIncludes` orqali /api/tutor marshrutiga biriktirilgan.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { getTopic, type Locale } from "@/lib/curriculum";
import { routing } from "@/i18n/routing";
import type { LessonContext } from "./prompt";

/** Kontekstga qo'shiladigan matnning yuqori chegarasi. */
const MAX_SOURCE_CHARS = 40_000;

async function readSource(locale: Locale, subject: string, topic: string) {
  const file = path.join(
    process.cwd(),
    "content",
    locale,
    subject,
    `${topic}.mdx`
  );
  try {
    return await fs.readFile(file, "utf8");
  } catch {
    return null;
  }
}

export async function loadLessonContext(
  locale: Locale,
  subjectSlug: string,
  topicSlug: string
): Promise<LessonContext | undefined> {
  const found = getTopic(subjectSlug, topicSlug);
  if (!found) return undefined;

  const { subject, topic } = found;

  // Avval foydalanuvchi tilida, topilmasa — asosiy tilda (o'zbekcha).
  let sourceLocale: Locale = locale;
  let source = await readSource(locale, subject.slug, topic.slug);
  if (source === null && locale !== routing.defaultLocale) {
    sourceLocale = routing.defaultLocale;
    source = await readSource(sourceLocale, subject.slug, topic.slug);
  }

  const context: LessonContext = {
    subjectTitle: subject.title[locale],
    topicTitle: topic.title[locale],
  };

  if (source !== null) {
    context.sourceLocale = sourceLocale;
    if (source.length > MAX_SOURCE_CHARS) {
      context.source = source.slice(0, MAX_SOURCE_CHARS);
      context.truncated = true;
    } else {
      context.source = source;
    }
  }

  return context;
}
