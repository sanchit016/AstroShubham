import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { INITIAL_TESTIMONIALS } from "@/lib/testimonialsData";

// Real client reviews for the mobile site.
// GET: approved reviews, leaving out the sample testimonials the old site seeds.
// POST: a review from someone with a paid booking under that email; saved unapproved
//       until it's approved (set `approved` to true on the Testimonial row).

type Row = { id: string; name: string; role: string; quote: string; rating: number; createdAt: Date };

const SAMPLE_QUOTES = new Set(INITIAL_TESTIMONIALS.map((t) => t.quote.trim()));

export async function GET() {
  try {
    const rows: Row[] = await db.testimonial.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    const reviews = rows
      .filter((r) => !SAMPLE_QUOTES.has(r.quote.trim()))
      .map((r) => ({ id: r.id, name: r.name, role: r.role, quote: r.quote, rating: r.rating, createdAt: r.createdAt }));
    const average = reviews.length ? reviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / reviews.length : null;
    return NextResponse.json({ success: true, reviews, count: reviews.length, average });
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    return NextResponse.json({ success: false, error: "Couldn't load reviews." }, { status: 500 });
  }
}

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const email = clean(body.email, 200).toLowerCase();
    const name = clean(body.name, 60);
    const city = clean(body.city, 80);
    const session = clean(body.session, 60);
    const quote = clean(body.quote, 600);
    const rating = Number(body.rating);

    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ success: false, error: "Please enter the email you booked with." }, { status: 400 });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ success: false, error: "Please choose a rating." }, { status: 400 });
    if (quote.length < 20) return NextResponse.json({ success: false, error: "Please write a little more (at least 20 characters)." }, { status: 400 });
    if (!name) return NextResponse.json({ success: false, error: "Please add the name to show." }, { status: 400 });

    // Only clients with a paid booking can leave a review.
    const booking = await db.booking.findFirst({
      where: { paymentStatus: "SUCCESS", user: { email: { equals: email, mode: "insensitive" } } },
      select: { id: true },
    });
    if (!booking) {
      return NextResponse.json(
        { success: false, error: "We couldn't find a paid session for that email. Please use the email you booked with." },
        { status: 403 }
      );
    }

    await db.testimonial.create({
      data: {
        name,
        role: [session || "Consultation", city].filter(Boolean).join(", "),
        quote,
        rating,
        approved: false,
      },
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    return NextResponse.json({ success: false, error: "Couldn't send your review. Please try again." }, { status: 500 });
  }
}
