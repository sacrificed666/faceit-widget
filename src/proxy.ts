import { NextResponse, type NextRequest } from "next/server";

import { isLocale, LOCALE_COOKIE, negotiateLocale, type Locale } from "@/shared/i18n/locales";

// The saved language, or the best match for the browser
const preferredLocale = (request: NextRequest): Locale => {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  return isLocale(saved) ? saved : negotiateLocale(request.headers.get("accept-language"));
};

// Adds the language to bare addresses and lowercases one in capitals
export const proxy = (request: NextRequest) => {
  const { pathname } = request.nextUrl;
  const [first, ...rest] = pathname.split("/").filter(Boolean);

  const lowercase = first?.toLowerCase();
  if (!isLocale(first) && isLocale(lowercase)) {
    const url = request.nextUrl.clone();
    url.pathname = ["", lowercase, ...rest].join("/");
    return NextResponse.redirect(url, 308);
  }

  if (!isLocale(first)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
    const response = NextResponse.redirect(url, 307);
    response.headers.set("Vary", "Accept-Language, Cookie");
    return response;
  }

  return NextResponse.next();
};

export const config = {
  matcher: [
    {
      source:
        "/((?!(?:_next/static|_next/image|api|overlay|flags|pwa|healthz|\\.well-known)(?:/|$)|(?:favicon\\.ico|icon\\.svg|apple-icon|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml)$).*)",
    },
  ],
};
