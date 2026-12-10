import { NextResponse } from "next/server";

// Retired. It used to re-seed sample testimonials and publish any submitted review
// without checking for a booking. Reviews now go through /api/reviews, which only
// accepts the email of a paid booking and saves reviews unapproved.
export async function GET() {
  return NextResponse.json({ success: false, error: "Moved to /api/reviews." }, { status: 410 });
}

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Please leave your review at astroshubhamchhabra.com/reviews/new using the email you booked with." },
    { status: 410 }
  );
}
