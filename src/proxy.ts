import { NextResponse, userAgent, type NextRequest } from "next/server";

// When NEXT_PUBLIC_MOBILE_HOME_AT_ROOT=1, phones get the new mobile home page at "/"
// (served from /progress); tablets and desktops keep the current site. While it's off,
// "/" is the current site for everyone and the new design is previewed at /progress.
const MOBILE_AT_ROOT = process.env.NEXT_PUBLIC_MOBILE_HOME_AT_ROOT === "1";
const VIEW_COOKIE = "astro_view";

function wantsMobile(request: NextRequest): boolean {
  const pref = request.cookies.get(VIEW_COOKIE)?.value;
  if (pref === "desktop") return false;
  if (pref === "mobile") return true;
  return userAgent(request).device.type === "mobile";
}

export function proxy(request: NextRequest) {
  if (!MOBILE_AT_ROOT) return NextResponse.next();

  // ?view=mobile / ?view=desktop switches design; ?view=auto goes back to detection.
  const view = request.nextUrl.searchParams.get("view");
  if (view === "mobile" || view === "desktop" || view === "auto") {
    const url = request.nextUrl.clone();
    url.searchParams.delete("view");
    const res = NextResponse.redirect(url);
    if (view === "auto") res.cookies.delete(VIEW_COOKIE);
    else res.cookies.set(VIEW_COOKIE, view, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    return res;
  }

  if (!wantsMobile(request)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/progress";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/"],
};
