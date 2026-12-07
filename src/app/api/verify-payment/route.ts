import { NextResponse } from "next/server";
import crypto from "crypto";
import { mockDb } from "@/lib/mockDb";
import { paypal } from "@/lib/paypal";
import { db } from "@/lib/db";
import { finalizeBooking, finalizeMockBooking, releaseBookingSlot } from "@/lib/bookingService";
import { getPackage, isSupportedCurrency } from "@/lib/pricing";
import { getCouponPrice } from "@/lib/coupons.server";

// Fake payments are only accepted in the local demo (npm run dev:mock), never on the live site.
const MOCK_PAYMENTS = process.env.NEXT_PUBLIC_MOCK_MODE === "1";

// What this PayPal order should cost: the pending booking saved when checkout started, or, if the
// database was unreachable then, the server's own price for the package (and coupon) requested.
async function expectedPaypalCharge(paypalOrderId: string, details: any): Promise<{ amount: number; currency: string } | null> {
  try {
    const booking = await db.booking.findUnique({ where: { orderId: paypalOrderId } });
    if (booking) return { amount: Number(booking.amountPaid), currency: booking.currency };
  } catch (err: any) {
    console.warn("DB lookup failed while checking PayPal amount:", err?.message || err);
  }
  if (!details?.packageId || !isSupportedCurrency(details?.currency)) return null;
  const pkg = getPackage(details.packageId);
  return { amount: await getCouponPrice(pkg, details.currency, details.couponCode), currency: details.currency };
}

async function verifyPaypalPayment(paypalOrderId: string, fallbackDetails?: any) {
  try {
    // --- MOCK FALLBACK CHECK ---
    if (MOCK_PAYMENTS && paypalOrderId.startsWith("order_mock")) {
      console.log("Mock PayPal order detected. Finalizing in-memory...");
      const mockBooking = await finalizeMockBooking(paypalOrderId, `mock_capture_${Date.now()}`);
      return NextResponse.json({ success: true, message: "Mock PayPal payment verified and finalized." });
    }

    if (!paypal.isConfigured()) {
      return NextResponse.json({ success: false, error: "PayPal is not configured." }, { status: 500 });
    }

    // Check the order is for the right amount before taking the money: PayPal orders can be
    // created from the browser with the public client id, so the amount can't be trusted.
    const expected = await expectedPaypalCharge(paypalOrderId, fallbackDetails);
    const order = await paypal.getOrder(paypalOrderId);
    if (
      !expected ||
      order.currency !== expected.currency ||
      !(order.amount >= expected.amount - 0.005)
    ) {
      console.error(`PayPal amount mismatch for ${paypalOrderId}: got ${order.amount} ${order.currency}, expected`, expected);
      return NextResponse.json(
        { success: false, error: "The payment amount doesn't match this booking. You have not been charged." },
        { status: 400 }
      );
    }

    const capture = await paypal.captureOrder(paypalOrderId);

    if (capture.status === "COMPLETED" && capture.captureId) {
      try {
        await finalizeBooking(paypalOrderId, capture.captureId, fallbackDetails);
      } catch (finalizeErr: any) {
        console.error("Non-fatal finalize error after PayPal capture:", finalizeErr?.message || finalizeErr);
      }
      return NextResponse.json({ success: true, message: "Payment verified and booking confirmed!" });
    }

    try {
      await releaseBookingSlot(paypalOrderId);
    } catch (dbErr) {
      mockDb.failBooking(paypalOrderId);
    }
    return NextResponse.json({ success: false, error: "PayPal payment was not completed." }, { status: 400 });
  } catch (error: any) {
    console.error("Error verifying PayPal payment:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to verify PayPal payment" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // PayPal path: capture the buyer-approved order and finalize the booking
    if (body.paypalOrderId) {
      return await verifyPaypalPayment(body.paypalOrderId, body);
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: "Missing verification parameters." },
        { status: 400 }
      );
    }

    // --- MOCK FALLBACK CHECK ---
    if (MOCK_PAYMENTS && (razorpay_order_id.startsWith("order_mock") || razorpay_signature === "mock_signature")) {
      console.log("Mock Order detected. Finalizing in-memory...");
      await finalizeMockBooking(razorpay_order_id, razorpay_payment_id);
      return NextResponse.json({ success: true, message: "Mock payment verified and finalized." });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error("Razorpay Key Secret is missing; cannot verify payment.");
      return NextResponse.json(
        { success: false, error: "We couldn't confirm the payment. Please contact us." },
        { status: 500 }
      );
    }

    // Standard Razorpay Signature Verification
    const generatedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature === razorpay_signature) {
      try {
        await finalizeBooking(razorpay_order_id, razorpay_payment_id, body);
      } catch (finalizeErr: any) {
        console.error("Non-fatal finalize error after Razorpay verification:", finalizeErr?.message || finalizeErr);
      }
      return NextResponse.json({ success: true, message: "Payment verified and booking confirmed!" });
    } else {
      try {
        await releaseBookingSlot(razorpay_order_id);
      } catch (dbErr) {
        mockDb.failBooking(razorpay_order_id);
      }
      return NextResponse.json({ success: false, error: "Payment signature verification failed." }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Error in POST /api/verify-payment:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to verify payment" },
      { status: 500 }
    );
  }
}
