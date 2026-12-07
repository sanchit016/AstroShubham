import { NextResponse } from "next/server";

// The visitor's country from their IP address, as reported by Vercel's edge network.
// Used to decide whether Indian (INR) prices may be shown. Null when unknown (e.g. local dev).
export async function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country");
  return NextResponse.json(
    { country: country ? country.toUpperCase() : null },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
