import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { ADMIN_COOKIE } from "@/lib/admin/cookie";

/**
 * Language routing.
 *
 *   /services      → English (served from app/[lang] with lang = "en")
 *   /ml/services   → Malayalam
 *   /en/services   → redirects to /services, so each page has one English URL
 *
 * Visitors who picked Malayalam with the language switch (which sets a
 * cookie) are sent to the Malayalam version of plain English URLs.
 *
 * /admin is not translated, and needs a signed-in session (see lib/admin).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (first === "admin") return adminGate(request);

  if (isLocale(first)) {
    if (first !== defaultLocale) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  const preferred = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(preferred) && preferred !== defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferred}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.rewrite(url);
}

/**
 * A quick first check: no cookie, no admin. Whether the session is real, and
 * what the person may do, is checked on the server by every page and change.
 */
function adminGate(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = request.cookies.has(ADMIN_COOKIE);
  let response: NextResponse;
  if (signedIn || pathname === "/admin/login") {
    response = NextResponse.next();
  } else {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname)}`;
    response = NextResponse.redirect(url);
  }
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  // Everything except API routes, Next.js internals, generated metadata
  // images and files with an extension (images, sitemap.xml, robots.txt…).
  matcher: ["/((?!api|_next|_vercel|opengraph-image|twitter-image|apple-icon|icon|.*\\..*).*)"],
};
