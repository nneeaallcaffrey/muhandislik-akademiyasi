import Link from "next/link";
import { subjects, countPublished } from "@/lib/curriculum";

export default function Home() {
  return (
    <main className="shell">
      <header className="masthead">
        <p className="eyebrow">MUHANDISLIK AKADEMIYASI</p>
        <h1>Mexanikaning fundamental fanlari</h1>
        <p className="lede">
          Nazariya, interaktiv simulyatsiya va tekshiriluvchi mashqlar bir
          darsda. Materialshunoslik, mashinasozlik, qurilish, robototexnika va
          aerokosmik yo'nalishlar uchun.
        </p>
      </header>

      <section className="subject-grid">
        {subjects.map((s) => {
          const ready = countPublished(s);
          return (
            <Link key={s.slug} href={`/${s.slug}`} className="subject-card">
              <p className="card-kicker">{s.short}</p>
              <h2>{s.title}</h2>
              <p className="card-text">{s.description}</p>
              <p className="card-meta">
                {s.topics.length} mavzu
                <span className="dot">·</span>
                {ready > 0 ? `${ready} tayyor` : "tayyorlanmoqda"}
              </p>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
