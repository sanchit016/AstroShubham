// Server-only: coupon codes and their prices. Never import this from a client component,
// or the codes become visible to anyone who opens the site's JavaScript.
import { PACKAGES, type CurrencyCode, type CouponQuote, type PackageDefinition } from "@/lib/pricing";

if (typeof window !== "undefined") {
  throw new Error("coupons.server.ts must only be imported on the server");
}

interface CouponDefinition {
  code: string;
  prices: Record<CurrencyCode, number>;
  packagePrices?: Record<string, Record<CurrencyCode, number>>;
  description: string;
}

const VALID_COUPONS: Record<string, CouponDefinition> = {
  CHHABRA_ADMIN_9472X: {
    code: "CHHABRA_ADMIN_9472X",
    prices: { INR: 1, USD: 0.5, CAD: 0.5 },
    description: "Internal Verification Access (₹1 / $0.50)",
  },
  ASTRO_SECRET_8819P: {
    code: "ASTRO_SECRET_8819P",
    prices: { INR: 1, USD: 0.5, CAD: 0.5 },
    description: "Owner Testing Pass (₹1 / $0.50)",
  },
  SHUBHAM1100: {
    code: "SHUBHAM1100",
    prices: { INR: 1100, USD: 15, CAD: 20 },
    packagePrices: {
      general: { INR: 1100, USD: 15, CAD: 20 },
      marriage: { INR: 1500, USD: 25, CAD: 35 },
    },
    description: "Special Consultation Blessings (General: ₹1,100 / Couple: ₹1,500)",
  },
  ASTRO1100: {
    code: "ASTRO1100",
    prices: { INR: 1100, USD: 15, CAD: 20 },
    packagePrices: {
      general: { INR: 1100, USD: 15, CAD: 20 },
      marriage: { INR: 1500, USD: 25, CAD: 35 },
    },
    description: "Special Consultation Offer (General: ₹1,100 / Couple: ₹1,500)",
  },
  SPECIAL1100: {
    code: "SPECIAL1100",
    prices: { INR: 1100, USD: 15, CAD: 20 },
    packagePrices: {
      general: { INR: 1100, USD: 15, CAD: 20 },
      marriage: { INR: 1500, USD: 25, CAD: 35 },
    },
    description: "Special Consultation Discount (General: ₹1,100 / Couple: ₹1,500)",
  },
  VEDIC1100: {
    code: "VEDIC1100",
    prices: { INR: 1100, USD: 15, CAD: 20 },
    packagePrices: {
      general: { INR: 1100, USD: 15, CAD: 20 },
      marriage: { INR: 1500, USD: 25, CAD: 35 },
    },
    description: "Vedic Wisdom Special (General: ₹1,100 / Couple: ₹1,500)",
  },
};

export function validateCoupon(code?: string | null): CouponDefinition | null {
  if (!code) return null;
  return VALID_COUPONS[code.trim().toUpperCase()] || null;
}

/** Price after the coupon (or the normal price if the code is missing or invalid). */
export function getCouponPrice(pkg: PackageDefinition, currency: CurrencyCode, code?: string | null): number {
  const coupon = validateCoupon(code);
  if (!coupon) return pkg.prices[currency];
  return coupon.packagePrices?.[pkg.id]?.[currency] ?? coupon.prices[currency];
}

export function getCouponAmountInSubunits(pkg: PackageDefinition, currency: CurrencyCode, code?: string | null): number {
  return Math.round(getCouponPrice(pkg, currency, code) * 100);
}

/** What the browser is allowed to know about a valid code: its final prices. */
export function couponQuote(code: string): CouponQuote | null {
  const coupon = validateCoupon(code);
  if (!coupon) return null;
  const prices: CouponQuote["prices"] = {};
  for (const pkg of PACKAGES) {
    prices[pkg.id] = {
      INR: getCouponPrice(pkg, "INR", coupon.code),
      USD: getCouponPrice(pkg, "USD", coupon.code),
      CAD: getCouponPrice(pkg, "CAD", coupon.code),
    };
  }
  return { code: coupon.code, description: coupon.description, prices };
}
