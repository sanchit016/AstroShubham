"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MOCK_MODE, demoSlots } from "./demo";
import { usePlace } from "./place";

export interface Slot {
  id: string;
  startTime: string; // ISO
  endTime: string; // ISO
  isBooked: boolean;
}

export function useSlots(packageId: string) {
  // Results are keyed by package so switching package shows "loading" without
  // resetting state inside the effect.
  const [result, setResult] = useState<{ key: string; slots: Slot[]; error: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (MOCK_MODE) {
      const t = setTimeout(() => setResult({ key: packageId, slots: demoSlots(packageId), error: "" }), 400);
      return () => clearTimeout(t);
    }
    fetch(`/api/slots?packageId=${encodeURIComponent(packageId)}`)
      .then((res) => res.json())
      .then((data: { success: boolean; slots?: Slot[]; error?: string }) => {
        if (cancelled) return;
        if (data.success) {
          const now = Date.now();
          const slots = (data.slots || [])
            .filter((s) => !s.isBooked && new Date(s.startTime).getTime() > now)
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
          setResult({ key: packageId, slots, error: "" });
        } else {
          setResult({ key: packageId, slots: [], error: data.error || "Couldn't load available times." });
        }
      })
      .catch(() => {
        if (!cancelled) setResult({ key: packageId, slots: [], error: "Couldn't load available times. Check your connection." });
      });
    return () => {
      cancelled = true;
    };
  }, [packageId]);

  const current = result?.key === packageId ? result : null;
  return { slots: current?.slots ?? [], loading: !current, error: current?.error ?? "" };
}

const noopSubscribe = () => () => {};
const browserTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Toronto";
  } catch {
    return "America/Toronto";
  }
};

/** The visitor's time zone: the place they chose, else the phone's own setting. */
export function useVisitorTimeZone(): string {
  const place = usePlace();
  const device = useSyncExternalStore(noopSubscribe, browserTz, () => "America/Toronto");
  return place?.tz || device;
}

export const INDIA_TZ = "Asia/Kolkata";

export function isIndiaTz(tz: string) {
  return tz === "Asia/Kolkata" || tz === "Asia/Calcutta";
}

/** "Toronto" from "America/Toronto", with the zone abbreviation when available. */
export function tzPlace(tz: string): string {
  if (tz === "GMT" || tz === "UTC") return tz;
  const city = tz.split("/").pop()?.replace(/_/g, " ") || tz;
  return city === "Calcutta" ? "Kolkata" : city;
}

export function tzAbbrev(tz: string, at: Date = new Date()): string {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName");
    return part?.value || "";
  } catch {
    return "";
  }
}

export function fmtTime(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz });
}

export function fmtDayShort(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: tz });
}

export function fmtDayLong(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: tz });
}

export function dayKey(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: tz }); // YYYY-MM-DD
}

export function monthLabel(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: tz });
}

export function weekdayShort(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleDateString("en-US", { weekday: "short", timeZone: tz });
}

export function dayOfMonth(iso: string | Date, tz: string) {
  return new Date(iso).toLocaleDateString("en-US", { day: "numeric", timeZone: tz });
}
