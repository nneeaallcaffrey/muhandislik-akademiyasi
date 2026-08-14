import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["uz", "ru", "en"],
  defaultLocale: "uz",
  localePrefix: "always",

  // Brauzer tiliga qarab avtomatik tanlash o'chirilgan.
  // "/" har doim /uz ga yo'naltiradi; tilni foydalanuvchi o'zi tanlaydi.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];