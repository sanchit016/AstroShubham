// Single source of truth for consultation packages and regional pricing.
// Both the client (BookingWidget/marketing copy) and the booking API import
// from here so a price can never drift between what's displayed and what's charged.

export type CurrencyCode = "USD" | "INR" | "CAD";

export const SUPPORTED_CURRENCIES: CurrencyCode[] = ["USD", "INR", "CAD"];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  INR: "₹",
  CAD: "CA$",
};

export interface PackageDefinition {
  id: string;
  title: string;
  description: string;
  duration: string;
  durationMinutes: number;
  prices: Record<CurrencyCode, number>; // major units, e.g. dollars/rupees
}

export const PACKAGES: PackageDefinition[] = [
  {
    id: "general",
    title: "General Consultation (Unlimited Questions)",
    description:
      "Connect for a private consultation to discuss all your life aspects (Career, Health, Family, etc.). Ask any number of questions.",
    duration: "45 Minutes",
    durationMinutes: 45,
    prices: { USD: 40, INR: 2100, CAD: 55 },
  },
  {
    id: "marriage",
    title: "Marriage Match & Couple Consultation",
    description:
      "Detailed Vedic & Lal Kitab compatibility reading for couples. Includes Gun Milan, planetary charts comparison, and Venus/7th house adjustments.",
    duration: "60 Minutes",
    durationMinutes: 60,
    prices: { USD: 60, INR: 3100, CAD: 85 },
  },
];

export function getPackage(id: string): PackageDefinition {
  return PACKAGES.find((p) => p.id === id) ?? PACKAGES[0];
}

export function isSupportedCurrency(value: unknown): value is CurrencyCode {
  return typeof value === "string" && (SUPPORTED_CURRENCIES as string[]).includes(value);
}

// Coupon codes live on the server only (src/lib/coupons.server.ts) so they never ship
// in the browser bundle. The browser asks /api/coupon and gets back this quote.
export interface CouponQuote {
  code: string;
  description: string;
  /** Final price per package id and currency. */
  prices: Record<string, Record<CurrencyCode, number>>;
}

export function getPrice(pkg: PackageDefinition, currency: CurrencyCode): number {
  return pkg.prices[currency];
}

export function getDiscountedPrice(pkg: PackageDefinition, currency: CurrencyCode, quote?: CouponQuote | null): number {
  return quote?.prices[pkg.id]?.[currency] ?? pkg.prices[currency];
}

export function getAmountInSubunits(pkg: PackageDefinition, currency: CurrencyCode): number {
  return Math.round(getPrice(pkg, currency) * 100);
}

export function formatPrice(pkg: PackageDefinition, currency: CurrencyCode): string {
  return `${CURRENCY_SYMBOLS[currency]}${getPrice(pkg, currency).toLocaleString(currency === "INR" ? "en-IN" : "en-US")}`;
}

export function formatDiscountedPrice(pkg: PackageDefinition, currency: CurrencyCode, quote?: CouponQuote | null): string {
  const price = getDiscountedPrice(pkg, currency, quote);
  const isFractional = price % 1 !== 0;
  const formattedNumber = isFractional
    ? price.toFixed(2)
    : price.toLocaleString(currency === "INR" ? "en-IN" : "en-US");
  return `${CURRENCY_SYMBOLS[currency]}${formattedNumber}`;
}
