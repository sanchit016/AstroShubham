import { NextResponse, userAgent, type NextRequest } from "next/server";

// When NEXT_PUBLIC_MOBILE_HOME_AT_ROOT=1, phones get the mobile pages at the normal URLs
// (served from /progress/...); tablets and desktops keep the current site. While it's off,
// every visitor gets the current site and the mobile pages are previewed under /progress.
const MOBILE_AT_ROOT = process.env.NEXT_PUBLIC_MOBILE_HOME_AT_ROOT === "1";
const VIEW_COOKIE = "astro_view";

// Desktop paths that have a mobile version under /progress.
const MOBILE_PATHS = new Set([
  "/",
  "/services/kundli-matching",
  "/services/lal-kitab-remedies",
  "/services/career-astrology",
  "/privacy",
  "/terms",
  "/refund",
  "/reviews",
  "/reviews/new",
]);

function wantsMobile(request: NextRequest): boolean {
  const pref = request.cookies.get(VIEW_COOKIE)?.value;
  if (pref === "desktop") return false;
  if (pref === "mobile") return true;
  return userAgent(request).device.type === "mobile";
}

// Ad clicks land on the home page first, so new visitors can read about Shubham ji before
// booking. Meta adds fbclid to every ad click; internal "Book" links never carry it, so
// /book keeps working normally for everyone else (emails, site buttons, search results).
function isAdClick(request: NextRequest): boolean {
  const q = request.nextUrl.searchParams;
  if (q.has("fbclid")) return true;
  const src = (q.get("utm_source") || "").toLowerCase();
  return ["meta", "facebook", "fb", "instagram", "ig"].includes(src);
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/book" && isAdClick(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    // Keep fbclid/utm params so the Meta pixel and analytics still credit the ad.
    if (!url.searchParams.has("utm_source")) url.searchParams.set("utm_source", "meta");
    if (!url.searchParams.has("utm_medium")) url.searchParams.set("utm_medium", "paid");
    return NextResponse.redirect(url, 302);
  }

  if (!MOBILE_AT_ROOT) return NextResponse.next();

  // ?view=mobile / ?view=desktop switches design; ?view=auto goes back to detection.
  const view = searchParams.get("view");
  if (view === "mobile" || view === "desktop" || view === "auto") {
    const url = request.nextUrl.clone();
    url.searchParams.delete("view");
    const res = NextResponse.redirect(url);
    if (view === "auto") res.cookies.delete(VIEW_COOKIE);
    else res.cookies.set(VIEW_COOKIE, view, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    return res;
  }

  // The mobile pages live at the real URLs now, so /progress addresses are duplicates:
  // send people and search engines to the real one.
  if (pathname === "/progress" || pathname.startsWith("/progress/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice("/progress".length) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (!MOBILE_PATHS.has(pathname) || !wantsMobile(request)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/progress" : `/progress${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/", "/book", "/services/:path*", "/privacy", "/terms", "/refund", "/reviews/:path*", "/progress", "/progress/:path*"],
};
