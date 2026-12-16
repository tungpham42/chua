import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, localeCookie } from "@/i18n/config";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();

  // Vietnamese unless the visitor has picked another language with the switcher.
  const saved = req.cookies.get(localeCookie)?.value;
  const url = req.nextUrl.clone();
  url.pathname = `/${isLocale(saved) ? saved : defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next.js internals and files.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
