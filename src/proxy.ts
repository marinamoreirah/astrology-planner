import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config";
import { db } from "@/lib/db";
import { appLocale } from "@/lib/settings/repository";

/*
 * Keeps every page in the app's language. The language picked in the app (saved in SQLite) is the one source of
 * truth: a page opened in another language, or with no language in its path, is redirected to it. Before the
 * first run picks one, the browser's language decides. The proxy runs in Node.js (Next 16), so it reads the
 * database like any server code.
 */

/** A supported language from Accept-Language, else the configured default. */
function browserLocale(request: NextRequest): Locale {
  const header = request.headers.get("accept-language") ?? "";
  const tags = header.split(",").map((part) => part.split(";")[0].trim().toLowerCase());
  for (const tag of tags) {
    const match = LOCALES.find((l) => l.toLowerCase() === tag || l.toLowerCase().split("-")[0] === tag.split("-")[0]);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}

/** The language saved in the app, or null before one is picked or when the database cannot be read. */
function savedLocale(): Locale | null {
  try {
    return appLocale(db());
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const current = LOCALES.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  const rest = current ? pathname.slice(current.length + 1) : pathname === "/" ? "" : pathname;
  // Only pages are moved: a form or server action posts to the page it came from and must reach it.
  // The design system documents both languages, so it opens in either
  if (current && (request.method !== "GET" || rest.startsWith("/design-system"))) return;
  const target = savedLocale() ?? current ?? browserLocale(request);
  if (target === current) return;
  request.nextUrl.pathname = `/${target}${rest}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and files with an extension (favicon, images, fonts)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
