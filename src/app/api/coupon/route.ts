import { NextResponse } from "next/server";
import { couponQuote } from "@/lib/coupons.server";

// Checks a coupon code on the server and returns only its final prices.
export async function POST(req: Request) {
  try {
    const { code } = (await req.json()) as { code?: unknown };
    if (typeof code !== "string" || !code.trim() || code.length > 40) {
      return NextResponse.json({ success: false, error: "Enter a coupon code." }, { status: 400 });
    }
    const quote = await couponQuote(code);
    if (!quote) {
      return NextResponse.json({ success: false, error: "That code isn't valid or has expired." }, { status: 404 });
    }
    return NextResponse.json({ success: true, coupon: quote });
  } catch {
    return NextResponse.json({ success: false, error: "Couldn't check the code. Please try again." }, { status: 500 });
  }
}
