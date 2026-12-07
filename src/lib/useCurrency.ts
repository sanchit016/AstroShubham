"use client";

import { useEffect, useState } from "react";
import type { CurrencyCode } from "@/lib/pricing";

const INDIA_TZ = new Set(["Asia/Kolkata", "Asia/Calcutta"]);

function deviceLooksIndian(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return INDIA_TZ.has(tz) || /-in$/i.test(navigator.language || "");
  } catch {
    return false;
  }
}

// Detects a visitor's currency from browser signals: India -> INR, Canada -> CAD, else USD.
export function detectCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "USD";
  try {
    const saved = localStorage.getItem("astro_currency") as CurrencyCode;
    if (saved && (saved === "INR" || saved === "USD" || saved === "CAD")) {
      return saved;
    }

    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const locale = navigator.language || "";

    if (deviceLooksIndian()) return "INR";

    const looksCanadian =
      /-ca$/i.test(locale) ||
      /^America\/(Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|Ottawa)$/.test(detectedTz);
    if (looksCanadian) return "CAD";

    return "USD";
  } catch {
    return "USD";
  }
}

export function setGlobalCurrency(newCurrency: CurrencyCode) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("astro_currency", newCurrency);
    window.dispatchEvent(new CustomEvent("currency-change", { detail: newCurrency }));
  } catch (e) {
    console.error("Failed to save currency preference:", e);
  }
}

/* ---------- Visitor country (from IP) ---------- */

// undefined = still checking, null = unknown, "IN"/"CA"/... = known.
let countryCache: string | null | undefined;
let countryPromise: Promise<string | null> | null = null;

function fetchCountry(): Promise<string | null> {
  if (countryCache !== undefined) return Promise.resolve(countryCache);
  if (!countryPromise) {
    countryPromise = fetch("/api/geo")
      .then((r) => r.json())
      .then((d: { country?: string | null }) => (countryCache = d.country ?? null))
      .catch(() => (countryCache = null));
  }
  return countryPromise;
}

export function useVisitorCountry(): string | null | undefined {
  const [country, setCountry] = useState<string | null | undefined>(countryCache);
  useEffect(() => {
    let alive = true;
    fetchCountry().then((c) => alive && setCountry(c));
    return () => {
      alive = false;
    };
  }, []);
  return country;
}

/**
 * Indian (INR) prices are only for visitors in India. Decided by IP country; if that's
 * unknown (local development), falls back to the device's time zone/language.
 */
export function useIndiaPricing(): boolean {
  const country = useVisitorCountry();
  if (country === undefined) return false;
  if (country === null) return typeof window !== "undefined" && deviceLooksIndian();
  return country === "IN";
}

// Shared across the homepage and the booking widget so both show the same
// currency for a given visitor with real-time switching.
export function useCurrency(): CurrencyCode {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const country = useVisitorCountry();
  const indiaAllowed = useIndiaPricing();

  useEffect(() => {
    setCurrency(detectCurrency());

    const handleCurrencyChange = (e: Event) => {
      const customEvent = e as CustomEvent<CurrencyCode>;
      if (customEvent.detail) {
        setCurrency(customEvent.detail);
      }
    };

    window.addEventListener("currency-change", handleCurrencyChange);
    return () => window.removeEventListener("currency-change", handleCurrencyChange);
  }, []);

  // Never show rupee prices outside India.
  if (currency === "INR" && !indiaAllowed) return country === "CA" ? "CAD" : "USD";
  return currency;
}

/** Currencies a visitor may pick from. */
export function useCurrencyOptions(): CurrencyCode[] {
  return useIndiaPricing() ? ["INR", "USD", "CAD"] : ["USD", "CAD"];
}
