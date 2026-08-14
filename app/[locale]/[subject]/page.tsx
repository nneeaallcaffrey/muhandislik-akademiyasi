import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  subjects,
  getSubject,
  countPublished,
  type Locale,
} from "@/lib/curriculum";
import { routing } from "@/i18n/routing";
import LocaleSwitch from "@/components/layout/LocaleSwitch";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    subjects.map((s) => ({ locale, subject: s.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; subject: string }>;
}) {
  const { locale, subject } = await params;
  const s = getSubject(subject);
  if (!s) return {};
  const lang = locale as Locale;
  return { title: s.title[lang], description: s.description[lang] };
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ locale: string; subject: string }>;
}) {
  const { locale, subject } = await params;
  setRequestLocale(locale);
  const s = getSubject(subject);
  if (!s) notFound();

  const lang = locale as Locale;
  const t = await getTranslations();
  const ready = countPublished(s);

  return (
    <main className="shell">
      <div className="top-bar">
        <nav className="crumbs">
          <Link href={`/${locale}`}>{t("nav.home")}</Link>
          <span>/</span>
          <span>{s.title[lang]}</span>
        </nav>
        <LocaleSwitch />
      </div>

      <header className="masthead">
        <p className="eyebrow">{s.short[lang].toUpperCase()}</p>
        <h1>{s.title[lang]}</h1>
        <p className="lede">{s.description[lang]}</p>
        <p className="card-meta">
          {t("subject.topicCount", { count: s.topics.length })}
          <span className="dot">·</span>
          {t("subject.readyCount", { count: ready })}
        </p>
      </header>

      <ol className="topic-list">
        {s.topics.map((topic, i) => {
          const n = String(i + 1).padStart(2, "0");
          if (!topic.published) {
            return (
              <li key={topic.slug} className="topic-row is-soon">
                <span className="topic-no">{n}</span>
                <span className="topic-title">{topic.title[lang]}</span>
                <span className="topic-flag">{t("subject.soon")}</span>
              </li>
            );
          }
          return (
            <li key={topic.slug} className="topic-row">
              <Link href={`/${locale}/${s.slug}/${topic.slug}`}>
                <span className="topic-no">{n}</span>
                <span className="topic-title">{topic.title[lang]}</span>
                <span className="topic-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}