import { NextResponse, userAgent, type NextRequest } from "next/server";

// Phones get the new mobile design; tablets and desktops keep the current site.
// A visitor can opt out with the "view full site" link, which sets this cookie.
const VIEW_COOKIE = "astro_view";

function wantsMobile(request: NextRequest): boolean {
  const pref = request.cookies.get(VIEW_COOKIE)?.value;
  if (pref === "desktop") return false;
  if (pref === "mobile") return true;
  return userAgent(request).device.type === "mobile";
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // ?view=mobile or ?view=desktop switches design (handy for testing on a laptop);
  // ?view=auto goes back to detecting the device.
  const view = searchParams.get("view");
  if (view === "mobile" || view === "desktop" || view === "auto") {
    const url = request.nextUrl.clone();
    url.searchParams.delete("view");
    const res = NextResponse.redirect(url);
    if (view === "auto") res.cookies.delete(VIEW_COOKIE);
    else res.cookies.set(VIEW_COOKIE, view, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    return res;
  }

  const mobile = wantsMobile(request);

  // Same URL for everyone: phones are served the mobile home page behind "/".
  if (pathname === "/") {
    if (!mobile) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/m";
    return NextResponse.rewrite(url);
  }

  // /m is an internal path; send anyone who lands on it directly back to "/".
  if (pathname === "/m") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // The mobile booking flow; desktop visitors use the booking widget on the home page.
  if (pathname === "/book" && !mobile) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    url.hash = "book";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/m", "/book"],
};
