import { NextRequest, NextResponse, userAgent } from "next/server";
import { db } from "@/lib/db";

// One row per session + page (see ScrollTracker). The first message saves the visit; later
// messages for the same page only raise depth and time, and mark a Book click.
export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (raw.length > 2000) return new NextResponse(null, { status: 413 });
    const body = JSON.parse(raw || "{}");

    const path = String(body.path || "").slice(0, 200);
    const sessionId = String(body.sessionId || "").slice(0, 64);
    if (!path.startsWith("/") || !sessionId) return new NextResponse(null, { status: 400 });

    const event = String(body.event || "click");
    const seconds = Math.max(0, Math.min(86400, Number(body.seconds) || 0));
    const depth = Math.max(0, Math.min(100, Math.round(Number(body.depth) || 0)));
    const referrer = String(body.referrer || "").slice(0, 120);
    const fromAd = body.fromAd === true;
    const country = req.headers.get("x-vercel-ip-country") || null;
    const ua = userAgent(req);
    if (ua.isBot) return new NextResponse(null, { status: 204 });
    const device = ua.device.type || "desktop";
    const viewId = `${sessionId}:${path}`;

    await db.$executeRawUnsafe(
      `insert into "PageEngagement" ("viewId","sessionId",path,"maxDepth","secondsOnPage",country,device,referrer,"fromAd")
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict ("viewId") do update set
         "maxDepth" = greatest("PageEngagement"."maxDepth", excluded."maxDepth"),
         "secondsOnPage" = greatest("PageEngagement"."secondsOnPage", excluded."secondsOnPage"),
         "fromAd" = "PageEngagement"."fromAd" or excluded."fromAd"`,
      viewId, sessionId, path, depth, seconds, country, device, referrer, fromAd,
    );

    // Book / WhatsApp / FAQ clicks are sent with paths like /services/kundli-matching/book-click-hero.
    // Also mark the page they clicked from, so one query shows views and clicks together.
    if (event === "click" && /\/book-click-/.test(path)) {
      const page = path.replace(/\/book-click-[^/]*$/, "");
      await db.$executeRawUnsafe(
        `update "PageEngagement" set "clickedBook" = true where "viewId" = $1`,
        `${sessionId}:${page}`,
      );
    }
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("engagement insert failed", e);
    return new NextResponse(null, { status: 204 });
  }
}
