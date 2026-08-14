"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type Head = { id: string; text: string; level: number };

export default function Toc() {
  const t = useTranslations("nav");
  const [items, setItems] = useState<Head[]>([]);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const body = document.getElementById("lesson-body");
    if (!body) return;

    const nodes = Array.from(body.querySelectorAll("h2, h3"));
    const list: Head[] = nodes.map((el, i) => {
      if (!el.id) el.id = `bolim-${i + 1}`;
      return {
        id: el.id,
        text: el.textContent ?? "",
        level: el.tagName === "H2" ? 2 : 3,
      };
    });
    setItems(list);

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" }
    );
    nodes.forEach((n) => obs.observe(n));
    return () => obs.disconnect();
  }, []);

  if (items.length === 0) return null;

  return (
    <nav className="toc" aria-label={t("sections")}>
      <p className="toc-head">{t("sections")}</p>
      <ul>
        {items.map((it) => (
          <li
            key={it.id}
            className={`toc-item lvl-${it.level}${
              active === it.id ? " is-active" : ""
            }`}
          >
            <a href={`#${it.id}`}>{it.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
