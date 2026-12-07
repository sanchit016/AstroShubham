"use client";

import { useEffect, useRef, useState } from "react";
import { getDiscountedPrice, type CouponQuote, type CurrencyCode, type PackageDefinition } from "@/lib/pricing";
import { trackEvent } from "@/lib/analytics";
import { MOCK_MODE } from "../demo";

// Same booking + payment flow as the desktop BookingWidget, using the same API routes:
// POST /api/bookings creates a pending booking and a Razorpay (INR) or PayPal (USD/CAD) order,
// then /api/verify-payment confirms it.

export interface BookingDetails {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  gender: string;
  notes: string;
}

interface CheckoutArgs {
  pkg: PackageDefinition;
  slotId: string;
  currency: CurrencyCode;
  coupon: string;
  quote: CouponQuote | null;
  details: BookingDetails;
  onPaid: (info: { bookingId?: string }) => void;
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface PaymentWindow {
  Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  paypal?: {
    Buttons: (options: Record<string, unknown>) => { render: (el: HTMLElement) => void };
  };
}
const payWindow = () => window as unknown as PaymentWindow;

function loadScript(src: string, id?: string): Promise<boolean> {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    if (id) script.id = id;
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useCheckout() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paypal, setPaypal] = useState<{ orderId: string; clientId: string; args: CheckoutArgs } | null>(null);
  const paypalRef = useRef<HTMLDivElement | null>(null);
  const bookingIdRef = useRef<string | undefined>(undefined);

  const purchased = (args: CheckoutArgs, transactionId: string) => {
    trackEvent("purchase", {
      transaction_id: transactionId,
      item_name: args.pkg.title,
      package_id: args.pkg.id,
      value: getDiscountedPrice(args.pkg, args.currency, args.quote),
      currency: args.currency,
    });
    args.onPaid({ bookingId: bookingIdRef.current });
  };

  const pay = async (args: CheckoutArgs) => {
    setSubmitting(true);
    setError("");
    setPaypal(null);
    if (MOCK_MODE) {
      // Demo: no booking is created and nothing is charged.
      await new Promise((r) => setTimeout(r, 1200));
      bookingIdRef.current = `demo${Date.now().toString(36)}`;
      setSubmitting(false);
      args.onPaid({ bookingId: bookingIdRef.current });
      return;
    }
    try {
      if (args.currency === "INR" && !payWindow().Razorpay) {
        const ok = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        if (!ok) throw new Error("Couldn't load the payment page. Check your connection and try again.");
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: args.pkg.id,
          timeSlotId: args.slotId,
          currency: args.currency,
          couponCode: args.coupon || undefined,
          ...args.details,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Booking couldn't be created. Please try again.");
      bookingIdRef.current = data.booking?.id;

      if (data.provider === "paypal") {
        setPaypal({ orderId: data.paypalOrderId, clientId: data.paypalClientId, args });
        setSubmitting(false);
        return;
      }

      const Razorpay = payWindow().Razorpay;
      if (!Razorpay) throw new Error("Couldn't load the payment page. Please try again.");
      const rzp = new Razorpay({
        key: data.razorpayKeyId,
        amount: data.amount,
        currency: data.currency,
        name: "AstroShubham",
        description: args.pkg.title,
        order_id: data.razorpayOrderId,
        prefill: { name: args.details.name, email: args.details.email, contact: args.details.phone },
        theme: { color: "#5C2558" },
        handler: async (response: RazorpayResponse) => {
          setSubmitting(true);
          try {
            const verify = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            }).then((r) => r.json());
            if (verify.success) purchased(args, response.razorpay_payment_id);
            else setError(verify.error || "We couldn't confirm the payment. Please contact us.");
          } catch {
            setError("We couldn't confirm the payment. Please contact us.");
          } finally {
            setSubmitting(false);
          }
        },
        modal: { ondismiss: () => setSubmitting(false) },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  // Render PayPal's own buttons once the order exists.
  useEffect(() => {
    if (!paypal || !paypalRef.current) return;
    let cancelled = false;
    const { args } = paypal;

    const render = () => {
      if (cancelled || !paypalRef.current) return;
      paypalRef.current.innerHTML = "";
      const pp = payWindow().paypal;
      if (!pp) return setError("Couldn't load PayPal. Please try again.");
      pp
        .Buttons({
          style: { shape: "pill", color: "gold", label: "pay", height: 48 },
          createOrder: () => paypal.orderId,
          onApprove: async () => {
            setSubmitting(true);
            try {
              const verify = await fetch("/api/verify-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  paypalOrderId: paypal.orderId,
                  packageId: args.pkg.id,
                  timeSlotId: args.slotId,
                  currency: args.currency,
                  couponCode: args.coupon || undefined,
                  ...args.details,
                }),
              }).then((r) => r.json());
              if (verify.success) purchased(args, paypal.orderId);
              else setError(verify.error || "We couldn't confirm the payment. Please contact us.");
            } catch {
              setError("We couldn't confirm the payment. Please contact us.");
            } finally {
              setSubmitting(false);
            }
          },
          onError: () => setError("PayPal ran into a problem. Please try again."),
        })
        .render(paypalRef.current);
    };

    const id = "paypal-sdk";
    const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(paypal.clientId)}&currency=${args.currency}`;
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing && existing.src === src && payWindow().paypal) {
      render();
    } else {
      existing?.remove();
      delete payWindow().paypal;
      loadScript(src, id).then((ok) => {
        if (ok) render();
        else setError("Couldn't load PayPal. Check your connection and try again.");
      });
    }
    return () => {
      cancelled = true;
    };
  }, [paypal]);

  return { pay, submitting, error, setError, paypalPending: !!paypal, resetPaypal: () => setPaypal(null), paypalRef };
}
