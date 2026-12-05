import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, LOCALES, type Locale } from "@/i18n/config";

/** The language picked in the app, else a supported one from Accept-Language, else the configured default. */
function preferredLocale(request: NextRequest): Locale {
  const picked = request.cookies.get(LOCALE_COOKIE)?.value;
  if (picked && isLocale(picked)) return picked;
  const header = request.headers.get("accept-language") ?? "";
  const tags = header.split(",").map((part) => part.split(";")[0].trim().toLowerCase());
  for (const tag of tags) {
    const match = LOCALES.find((l) => l.toLowerCase() === tag || l.toLowerCase().split("-")[0] === tag.split("-")[0]);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}

/** Redirects paths without a locale prefix (e.g. "/" or "/design-system") to "/<locale>/...". */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;
  request.nextUrl.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and files with an extension (favicon, images, fonts)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
