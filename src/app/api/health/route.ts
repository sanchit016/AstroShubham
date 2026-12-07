import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { googleCalendar } from "@/lib/googleCalendar";

// Launch-readiness check. Reports only whether each setting is present (never its value),
// so it is safe to open in a browser: /api/health
export const dynamic = "force-dynamic";

export async function GET() {
  const env = process.env;
  const razorpayKey = env.RAZORPAY_KEY_ID || "";

  let database = false;
  try {
    await db.$queryRaw`SELECT 1`;
    database = true;
  } catch {
    database = false;
  }

  let openSlots: number | null = null;
  if (googleCalendar.isConfigured()) {
    try {
      openSlots = (await googleCalendar.getAvailableSlots("general")).length;
    } catch {
      openSlots = null;
    }
  }

  const checks = {
    demoModeOff: env.NEXT_PUBLIC_MOCK_MODE !== "1",
    paypalConfigured: !!(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET),
    paypalLive: env.PAYPAL_MODE === "live",
    razorpayConfigured: !!(razorpayKey && env.RAZORPAY_KEY_SECRET),
    razorpayLive: razorpayKey.startsWith("rzp_live_"),
    razorpayWebhookSecret: !!env.RAZORPAY_WEBHOOK_SECRET,
    database,
    googleCalendar: googleCalendar.isConfigured(),
    calendarHasOpenSlots: (openSlots ?? 0) > 0,
    confirmationEmail: !!(
      (env.GOOGLE_REFRESH_TOKEN && env.GOOGLE_CLIENT_ID) ||
      (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)
    ),
    metaPixel: !!env.NEXT_PUBLIC_META_PIXEL_ID,
    mobileHomeAtRoot: env.NEXT_PUBLIC_MOBILE_HOME_AT_ROOT === "1",
  };

  const required = [
    "demoModeOff", "paypalConfigured", "paypalLive", "razorpayConfigured", "razorpayLive",
    "razorpayWebhookSecret", "database", "googleCalendar", "calendarHasOpenSlots", "confirmationEmail",
  ] as const;
  const missing = required.filter((k) => !checks[k]);

  return NextResponse.json(
    { readyForPayments: missing.length === 0, missing, openSlots, checks },
    { headers: { "Cache-Control": "no-store" } }
  );
}
