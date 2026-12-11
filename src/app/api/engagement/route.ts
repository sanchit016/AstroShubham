import { NextRequest, NextResponse, userAgent } from "next/server";
import { db } from "@/lib/db";

// Stores one row when a visitor scrolls halfway down a page (see ScrollTracker).
export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (raw.length > 2000) return new NextResponse(null, { status: 413 });
    const body = JSON.parse(raw || "{}");

    const path = String(body.path || "").slice(0, 200);
    const sessionId = String(body.sessionId || "").slice(0, 64);
    if (!path.startsWith("/") || !sessionId) return new NextResponse(null, { status: 400 });

    const seconds = Math.max(0, Math.min(86400, Number(body.seconds) || 0));
    const referrer = String(body.referrer || "").slice(0, 120);
    const fromAd = body.fromAd === true;
    const country = req.headers.get("x-vercel-ip-country") || null;
    const ua = userAgent(req);
    if (ua.isBot) return new NextResponse(null, { status: 204 });
    const device = ua.device.type || "desktop";
    // One row per session + page, so reloads don't double count.
    const viewId = `${sessionId}:${path}`;

    await db.$executeRawUnsafe(
      `insert into "PageEngagement" ("viewId","sessionId",path,"maxDepth","secondsOnPage",country,device,referrer,"fromAd")
       values ($1,$2,$3,50,$4,$5,$6,$7,$8) on conflict ("viewId") do nothing`,
      viewId, sessionId, path, seconds, country, device, referrer, fromAd,
    );
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("engagement insert failed", e);
    return new NextResponse(null, { status: 204 });
  }
}
