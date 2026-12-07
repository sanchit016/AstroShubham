// Server-only: coupon codes and their prices. Never import this from a client component,
// or the codes become visible to anyone who opens the site's JavaScript.
import { PACKAGES, type CurrencyCode, type CouponQuote, type PackageDefinition } from "@/lib/pricing";
import { db } from "@/lib/db";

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
  // Owner testing: any session for exactly ₹1 / US$1 / CA$1. Keep this code private.
  ASTROTEST6CVH8: {
    code: "ASTROTEST6CVH8",
    prices: { INR: 1, USD: 1, CAD: 1 },
    description: "Testing price (₹1 / $1 / CA$1)",
  },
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

// Codes added in the database (Supabase -> Table Editor -> Coupon): a percentage off,
// optionally for one session type only, with an optional expiry date and usage limit.
interface DbCoupon {
  code: string;
  percentOff: number;
  appliesTo: string;
  maxUses: number | null;
  usedCount: number;
  expiresAt: Date | null;
  active: boolean;
}

type Resolved = { kind: "fixed"; def: CouponDefinition } | { kind: "percent"; row: DbCoupon };

async function resolveCoupon(code?: string | null): Promise<Resolved | null> {
  const c = (code || "").trim().toUpperCase();
  if (!c || c.length > 40) return null;
  const fixed = VALID_COUPONS[c];
  if (fixed) return { kind: "fixed", def: fixed };
  try {
    const row = (await db.coupon.findFirst({ where: { code: { equals: c, mode: "insensitive" } } })) as DbCoupon | null;
    if (!row || !row.active) return null;
    if (row.expiresAt && row.expiresAt.getTime() < Date.now()) return null;
    if (row.maxUses != null && row.usedCount >= row.maxUses) return null;
    return { kind: "percent", row };
  } catch (err) {
    console.error("Coupon lookup failed:", err);
    return null;
  }
}

function discounted(price: number, currency: CurrencyCode, percentOff: number): number {
  const v = price * (1 - percentOff / 100);
  return currency === "INR" ? Math.round(v) : Math.round(v * 100) / 100;
}

function priceWith(r: Resolved | null, pkg: PackageDefinition, currency: CurrencyCode): number {
  if (!r) return pkg.prices[currency];
  if (r.kind === "fixed") return r.def.packagePrices?.[pkg.id]?.[currency] ?? r.def.prices[currency];
  if (r.row.appliesTo !== "all" && r.row.appliesTo !== pkg.id) return pkg.prices[currency];
  return discounted(pkg.prices[currency], currency, r.row.percentOff);
}

/** Price after the coupon (or the normal price if the code is missing, invalid, expired or used up). */
export async function getCouponPrice(pkg: PackageDefinition, currency: CurrencyCode, code?: string | null): Promise<number> {
  return priceWith(await resolveCoupon(code), pkg, currency);
}

export async function getCouponAmountInSubunits(pkg: PackageDefinition, currency: CurrencyCode, code?: string | null): Promise<number> {
  return Math.round((await getCouponPrice(pkg, currency, code)) * 100);
}

/** The code as stored, if it's currently valid and actually lowers this package's price. */
export async function appliedCouponCode(pkg: PackageDefinition, currency: CurrencyCode, code?: string | null): Promise<string | null> {
  const r = await resolveCoupon(code);
  if (!r) return null;
  return priceWith(r, pkg, currency) < pkg.prices[currency] ? (r.kind === "fixed" ? r.def.code : r.row.code.toUpperCase()) : null;
}

/** Count one use of a database code (called once a booking that used it is paid). */
export async function recordCouponUse(code?: string | null): Promise<void> {
  const c = (code || "").trim().toUpperCase();
  if (!c || VALID_COUPONS[c]) return;
  try {
    await db.coupon.updateMany({ where: { code: { equals: c, mode: "insensitive" } }, data: { usedCount: { increment: 1 } } });
  } catch (err) {
    console.error("Failed to count coupon use:", err);
  }
}

/** What the browser is allowed to know about a valid code: its final prices. */
export async function couponQuote(code: string): Promise<CouponQuote | null> {
  const r = await resolveCoupon(code);
  if (!r) return null;
  const prices: CouponQuote["prices"] = {};
  for (const pkg of PACKAGES) {
    prices[pkg.id] = {
      INR: priceWith(r, pkg, "INR"),
      USD: priceWith(r, pkg, "USD"),
      CAD: priceWith(r, pkg, "CAD"),
    };
  }
  if (r.kind === "fixed") return { code: r.def.code, description: r.def.description, prices };
  const scope = r.row.appliesTo === "general" ? " on the general consultation" : r.row.appliesTo === "marriage" ? " on kundli matching" : "";
  return { code: r.row.code.toUpperCase(), description: `${r.row.percentOff}% off${scope}`, prices };
}
