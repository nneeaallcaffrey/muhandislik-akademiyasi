import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getTopic, publishedParams, type Locale } from "@/lib/curriculum";
import { routing } from "@/i18n/routing";
import Toc from "@/components/layout/Toc";
import LocaleSwitch from "@/components/layout/LocaleSwitch";
import TutorPanel from "@/components/tutor/TutorPanel";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    publishedParams().map((p) => ({ locale, ...p }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; subject: string; topic: string }>;
}) {
  const { locale, subject, topic } = await params;
  const found = getTopic(subject, topic);
  if (!found) return {};
  const lang = locale as Locale;
  return { title: `${found.topic.title[lang]} — ${found.subject.title[lang]}` };
}

async function loadContent(locale: string, subject: string, topic: string) {
  try {
    const mod = await import(`@/content/${locale}/${subject}/${topic}.mdx`);
    return mod.default;
  } catch {
    return null;
  }
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ locale: string; subject: string; topic: string }>;
}) {
  const { locale, subject, topic } = await params;
  setRequestLocale(locale);

  const found = getTopic(subject, topic);
  if (!found || !found.topic.published) notFound();

  const { subject: s, topic: tp, index, prev, next } = found;
  const lang = locale as Locale;
  const t = await getTranslations();
  const Content = await loadContent(locale, subject, topic);

  return (
    <div className="lesson-shell">
      <aside className="rail rail-left">
        <Link href={`/${locale}/${s.slug}`} className="rail-back">
          ← {s.title[lang]}
        </Link>
        <ol className="rail-list">
          {s.topics.map((item, i) => {
            const n = String(i + 1).padStart(2, "0");
            const current = item.slug === tp.slug;
            if (!item.published) {
              return (
                <li key={item.slug} className="rail-item is-soon">
                  <span className="rail-no">{n}</span>
                  <span>{item.title[lang]}</span>
                </li>
              );
            }
            return (
              <li
                key={item.slug}
                className={`rail-item${current ? " is-current" : ""}`}
              >
                <Link href={`/${locale}/${s.slug}/${item.slug}`}>
                  <span className="rail-no">{n}</span>
                  <span>{item.title[lang]}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </aside>

      <div className="lesson-main">
        <div className="lesson-top">
          <span className="eyebrow">
            {s.title[lang].toUpperCase()} · {String(index + 1).padStart(2, "0")}
          </span>
          <LocaleSwitch />
        </div>

        <article className="lesson" id="lesson-body">
          {Content ? (
            <Content />
          ) : (
            <>
              <h1>{tp.title[lang]}</h1>
              <div className="notice">
                <p>{t("lesson.notTranslated")}</p>
                <Link href={`/uz/${s.slug}/${tp.slug}`} className="notice-link">
                  {t("lesson.readInUzbek")} →
                </Link>
              </div>
            </>
          )}
        </article>

        <nav className="lesson-nav">
          {prev && prev.published ? (
            <Link href={`/${locale}/${s.slug}/${prev.slug}`} className="nav-prev">
              <span className="nav-dir">← {t("nav.prevTopic")}</span>
              <span className="nav-title">{prev.title[lang]}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && next.published ? (
            <Link href={`/${locale}/${s.slug}/${next.slug}`} className="nav-next">
              <span className="nav-dir">{t("nav.nextTopic")} →</span>
              <span className="nav-title">{next.title[lang]}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>

      <aside className="rail rail-right">
        <Toc />
      </aside>

      {/* Murabbiy joriy darsning matniga tayanadi */}
      <TutorPanel subject={s.slug} topic={tp.slug} />
    </div>
  );
}