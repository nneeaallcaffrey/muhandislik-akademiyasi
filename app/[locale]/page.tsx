import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { subjects, countPublished, type Locale } from "@/lib/curriculum";
import LocaleSwitch from "@/components/layout/LocaleSwitch";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;
  const t = await getTranslations();

  return (
    <main className="shell">
      <div className="top-bar">
        <span className="eyebrow">{t("site.name").toUpperCase()}</span>
        <LocaleSwitch />
      </div>

      <header className="masthead">
        <h1>{t("site.tagline")}</h1>
        <p className="lede">{t("site.lede")}</p>
      </header>

      <section className="subject-grid">
        {subjects.map((s) => {
          const ready = countPublished(s);
          return (
            <Link
              key={s.slug}
              href={`/${locale}/${s.slug}`}
              className="subject-card"
            >
              <p className="card-kicker">{s.short[lang]}</p>
              <h2>{s.title[lang]}</h2>
              <p className="card-text">{s.description[lang]}</p>
              <p className="card-meta">
                {t("subject.topicCount", { count: s.topics.length })}
                <span className="dot">·</span>
                {ready > 0
                  ? t("subject.readyCount", { count: ready })
                  : t("subject.inProgress")}
              </p>
            </Link>
          );
        })}
      </section>
    </main>
  );
}