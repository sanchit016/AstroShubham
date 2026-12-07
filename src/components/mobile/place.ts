"use client";

import { useSyncExternalStore } from "react";
import { setGlobalCurrency } from "@/lib/useCurrency";
import type { CurrencyCode } from "@/lib/pricing";

// Where the visitor is joining from. Chosen once (location access, a city, or a time zone)
// and kept on the device; it decides the time zone slots are shown in and the currency.

export interface Place {
  city: string;
  country: string; // ISO 3166 alpha-2, or "" if unknown
  tz: string; // IANA time zone
  currency: CurrencyCode;
  source: "location" | "city" | "timezone";
}

const KEY = "astro_place";
const EVENT = "astro-place-change";
const OPEN_EVENT = "astro-place-open";

export function currencyForCountry(country: string): CurrencyCode {
  if (country === "IN") return "INR";
  if (country === "CA") return "CAD";
  return "USD";
}

const CANADA_TZ = /^America\/(Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Whitehorse|Yellowknife|Moncton|Glace_Bay|Iqaluit)$/;
export function countryForTz(tz: string): string {
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
  if (CANADA_TZ.test(tz)) return "CA";
  return "";
}

export interface CityOption {
  city: string;
  country: string;
  countryName: string;
  tz: string;
}

/** Any city worldwide, from Open-Meteo's free place search (no key; it returns each place's time zone). */
export async function searchCities(query: string, signal?: AbortSignal): Promise<CityOption[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: { name: string; admin1?: string; country?: string; country_code?: string; timezone?: string }[];
  };
  return (data.results || [])
    .filter((r) => r.timezone && r.country_code)
    .map((r) => ({
      city: r.name,
      country: r.country_code!.toUpperCase(),
      countryName: [r.admin1, r.country].filter(Boolean).join(", "),
      tz: r.timezone!,
    }));
}

// Cities most of our clients join from. Anything else: location access or picking a time zone.
export const CITIES: CityOption[] = [
  { city: "Toronto", country: "CA", countryName: "Canada", tz: "America/Toronto" },
  { city: "Brampton", country: "CA", countryName: "Canada", tz: "America/Toronto" },
  { city: "Mississauga", country: "CA", countryName: "Canada", tz: "America/Toronto" },
  { city: "Ottawa", country: "CA", countryName: "Canada", tz: "America/Toronto" },
  { city: "Montreal", country: "CA", countryName: "Canada", tz: "America/Montreal" },
  { city: "Winnipeg", country: "CA", countryName: "Canada", tz: "America/Winnipeg" },
  { city: "Calgary", country: "CA", countryName: "Canada", tz: "America/Edmonton" },
  { city: "Edmonton", country: "CA", countryName: "Canada", tz: "America/Edmonton" },
  { city: "Vancouver", country: "CA", countryName: "Canada", tz: "America/Vancouver" },
  { city: "Surrey", country: "CA", countryName: "Canada", tz: "America/Vancouver" },
  { city: "New York", country: "US", countryName: "USA", tz: "America/New_York" },
  { city: "New Jersey", country: "US", countryName: "USA", tz: "America/New_York" },
  { city: "Boston", country: "US", countryName: "USA", tz: "America/New_York" },
  { city: "Washington DC", country: "US", countryName: "USA", tz: "America/New_York" },
  { city: "Atlanta", country: "US", countryName: "USA", tz: "America/New_York" },
  { city: "Chicago", country: "US", countryName: "USA", tz: "America/Chicago" },
  { city: "Dallas", country: "US", countryName: "USA", tz: "America/Chicago" },
  { city: "Houston", country: "US", countryName: "USA", tz: "America/Chicago" },
  { city: "Denver", country: "US", countryName: "USA", tz: "America/Denver" },
  { city: "Phoenix", country: "US", countryName: "USA", tz: "America/Phoenix" },
  { city: "Seattle", country: "US", countryName: "USA", tz: "America/Los_Angeles" },
  { city: "San Francisco / Bay Area", country: "US", countryName: "USA", tz: "America/Los_Angeles" },
  { city: "Los Angeles", country: "US", countryName: "USA", tz: "America/Los_Angeles" },
  { city: "Fresno", country: "US", countryName: "USA", tz: "America/Los_Angeles" },
  { city: "London", country: "GB", countryName: "UK", tz: "Europe/London" },
  { city: "Birmingham", country: "GB", countryName: "UK", tz: "Europe/London" },
  { city: "Leicester", country: "GB", countryName: "UK", tz: "Europe/London" },
  { city: "Manchester", country: "GB", countryName: "UK", tz: "Europe/London" },
  { city: "Dublin", country: "IE", countryName: "Ireland", tz: "Europe/Dublin" },
  { city: "Berlin", country: "DE", countryName: "Germany", tz: "Europe/Berlin" },
  { city: "Rome / Milan", country: "IT", countryName: "Italy", tz: "Europe/Rome" },
  { city: "Dubai", country: "AE", countryName: "UAE", tz: "Asia/Dubai" },
  { city: "Doha", country: "QA", countryName: "Qatar", tz: "Asia/Qatar" },
  { city: "Singapore", country: "SG", countryName: "Singapore", tz: "Asia/Singapore" },
  { city: "Sydney", country: "AU", countryName: "Australia", tz: "Australia/Sydney" },
  { city: "Melbourne", country: "AU", countryName: "Australia", tz: "Australia/Melbourne" },
  { city: "Brisbane", country: "AU", countryName: "Australia", tz: "Australia/Brisbane" },
  { city: "Adelaide", country: "AU", countryName: "Australia", tz: "Australia/Adelaide" },
  { city: "Perth", country: "AU", countryName: "Australia", tz: "Australia/Perth" },
  { city: "Auckland", country: "NZ", countryName: "New Zealand", tz: "Pacific/Auckland" },
  { city: "Delhi", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
  { city: "Ludhiana", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
  { city: "Chandigarh", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
  { city: "Amritsar", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
  { city: "Jalandhar", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
  { city: "Mumbai", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
  { city: "Bengaluru", country: "IN", countryName: "India", tz: "Asia/Kolkata" },
];

function read(): Place | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Place;
    if (!p || typeof p.tz !== "string" || !p.tz) return null;
    // Reject a stored zone the browser doesn't recognise.
    new Intl.DateTimeFormat("en-US", { timeZone: p.tz });
    return p;
  } catch {
    return null;
  }
}

// Cache so useSyncExternalStore gets a stable snapshot between changes.
let cached: { raw: string | null | undefined; place: Place | null } = { raw: undefined, place: null };
function snapshot(): Place | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* storage unavailable */
  }
  if (raw !== cached.raw) cached = { raw, place: read() };
  return cached.place;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** The saved place, or null if the visitor hasn't chosen one yet (always null on the server). */
export function usePlace(): Place | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

/** True once the page is running in the browser (lets the gate wait for hydration). */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function savePlace(place: Place) {
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  setGlobalCurrency(place.currency);
  window.dispatchEvent(new Event(EVENT));
}

/** Re-open the location picker (e.g. from a "Change" link). */
export function openPlacePicker() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
export const PLACE_OPEN_EVENT = OPEN_EVENT;

export function placeLabel(p: Place) {
  return p.city || p.tz.split("/").pop()?.replace(/_/g, " ") || p.tz;
}

/**
 * Uses the phone's location to work out the city, country and time zone. The coordinates
 * (rounded to about 1 km) are sent to OpenStreetMap and Open-Meteo for the lookup only.
 */
export async function placeFromLocation(): Promise<Place> {
  const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  });
  const lat = pos.coords.latitude.toFixed(2);
  const lon = pos.coords.longitude.toFixed(2);

  const [geo, tzRes] = await Promise.allSettled([
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&lat=${lat}&lon=${lon}`, { headers: { "Accept-Language": "en" } }).then((r) => r.json()),
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=1&daily=sunrise`).then((r) => r.json()),
  ]);

  const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const tz = tzRes.status === "fulfilled" && typeof tzRes.value?.timezone === "string" && tzRes.value.timezone !== "GMT" ? tzRes.value.timezone : browserTz;
  let city = "";
  let country = "";
  if (geo.status === "fulfilled" && geo.value?.address) {
    const a = geo.value.address as Record<string, string>;
    city = a.city || a.town || a.village || a.county || a.state || "";
    country = (a.country_code || "").toUpperCase();
  }
  if (!country) country = countryForTz(tz);
  return { city, country, tz, currency: currencyForCountry(country), source: "location" };
}

export function placeFromCity(c: CityOption): Place {
  return { city: c.city, country: c.country, tz: c.tz, currency: currencyForCountry(c.country), source: "city" };
}

export function placeFromTz(tz: string): Place {
  const country = countryForTz(tz);
  return { city: "", country, tz, currency: currencyForCountry(country), source: "timezone" };
}
