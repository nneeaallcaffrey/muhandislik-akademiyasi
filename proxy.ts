import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Barcha yo'llar, lekin API, statik fayllar va rasmlardan tashqari
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};