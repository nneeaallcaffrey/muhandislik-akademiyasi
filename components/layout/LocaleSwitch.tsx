"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { routing } from "@/i18n/routing";

const LABELS: Record<string, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

const SHORT: Record<string, string> = {
  uz: "UZ",
  ru: "RU",
  en: "EN",
};

export default function LocaleSwitch() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const current = segments[0];
  const rest = segments.slice(1).join("/");

  return (
    <nav className="locale-switch" aria-label="Til / Язык / Language">
      {routing.locales.map((loc) => {
        const href = rest ? `/${loc}/${rest}` : `/${loc}`;
        const active = loc === current;
        return (
          <Link
            key={loc}
            href={href}
            className={`locale-item${active ? " is-active" : ""}`}
            aria-current={active ? "true" : undefined}
            title={LABELS[loc]}
          >
            {SHORT[loc]}
          </Link>
        );
      })}
    </nav>
  );
}
