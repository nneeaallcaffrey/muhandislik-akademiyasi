import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopic, publishedParams } from "@/lib/curriculum";
import Toc from "@/components/layout/Toc";

export function generateStaticParams() {
  return publishedParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  const { subject, topic } = await params;
  const found = getTopic(subject, topic);
  if (!found) return {};
  return {
    title: `${found.topic.title} — ${found.subject.title}`,
    description: `${found.subject.title} kursining ${found.index + 1}-mavzusi.`,
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  const { subject, topic } = await params;
  const found = getTopic(subject, topic);
  if (!found || !found.topic.published) notFound();

  const { subject: s, topic: t, index, prev, next } = found;

  const { default: Content } = await import(
    `@/content/uz/${subject}/${topic}.mdx`
  );

  return (
    <div className="lesson-shell">
      {/* ---- chap panel: fan mavzulari ---- */}
      <aside className="rail rail-left">
        <Link href={`/${s.slug}`} className="rail-back">
          ← {s.title}
        </Link>
        <ol className="rail-list">
          {s.topics.map((item, i) => {
            const n = String(i + 1).padStart(2, "0");
            const current = item.slug === t.slug;
            if (!item.published) {
              return (
                <li key={item.slug} className="rail-item is-soon">
                  <span className="rail-no">{n}</span>
                  <span>{item.title}</span>
                </li>
              );
            }
            return (
              <li
                key={item.slug}
                className={`rail-item${current ? " is-current" : ""}`}
              >
                <Link href={`/${s.slug}/${item.slug}`}>
                  <span className="rail-no">{n}</span>
                  <span>{item.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </aside>

      {/* ---- markaz: dars ---- */}
      <div className="lesson-main">
        <article className="lesson" id="lesson-body">
          <p className="eyebrow">
            {s.title.toUpperCase()} · {String(index + 1).padStart(2, "0")}
          </p>
          <Content />
        </article>

        <nav className="lesson-nav">
          {prev && prev.published ? (
            <Link href={`/${s.slug}/${prev.slug}`} className="nav-prev">
              <span className="nav-dir">← Oldingi mavzu</span>
              <span className="nav-title">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && next.published ? (
            <Link href={`/${s.slug}/${next.slug}`} className="nav-next">
              <span className="nav-dir">Keyingi mavzu →</span>
              <span className="nav-title">{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>

      {/* ---- o'ng panel: dars ichidagi sarlavhalar ---- */}
      <aside className="rail rail-right">
        <Toc />
      </aside>
    </div>
  );
}
