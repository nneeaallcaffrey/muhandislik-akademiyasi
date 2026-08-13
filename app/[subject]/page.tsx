import Link from "next/link";
import { notFound } from "next/navigation";
import { subjects, getSubject, countPublished } from "@/lib/curriculum";

export function generateStaticParams() {
  return subjects.map((s) => ({ subject: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const s = getSubject(subject);
  if (!s) return {};
  return {
    title: `${s.title} — Muhandislik Akademiyasi`,
    description: s.description,
  };
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const s = getSubject(subject);
  if (!s) notFound();

  const ready = countPublished(s);

  return (
    <main className="shell">
      <nav className="crumbs">
        <Link href="/">Bosh sahifa</Link>
        <span>/</span>
        <span>{s.title}</span>
      </nav>

      <header className="masthead">
        <p className="eyebrow">{s.short.toUpperCase()}</p>
        <h1>{s.title}</h1>
        <p className="lede">{s.description}</p>
        <p className="card-meta">
          {s.topics.length} mavzu
          <span className="dot">·</span>
          {ready} tayyor
        </p>
      </header>

      <ol className="topic-list">
        {s.topics.map((t, i) => {
          const n = String(i + 1).padStart(2, "0");
          if (!t.published) {
            return (
              <li key={t.slug} className="topic-row is-soon">
                <span className="topic-no">{n}</span>
                <span className="topic-title">{t.title}</span>
                <span className="topic-flag">tayyorlanmoqda</span>
              </li>
            );
          }
          return (
            <li key={t.slug} className="topic-row">
              <Link href={`/${s.slug}/${t.slug}`}>
                <span className="topic-no">{n}</span>
                <span className="topic-title">{t.title}</span>
                <span className="topic-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
