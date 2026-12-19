"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Saves one row per page view in our own database as soon as the page opens, then updates
// that row with how far the visitor scrolled and how long they stayed. Earlier, a row was only
// saved once a visitor scrolled halfway, so quick visits from Facebook and Instagram ads never
// showed up. The Meta pixel and Google Analytics still get the "Scroll50" event as before.
const AD_FLAG = "astro_from_ad";

export function sessionId(): string {
  try {
    let id = sessionStorage.getItem("astro_sid");
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem("astro_sid", id);
    }
    return id;
  } catch {
    return "nosession";
  }
}

function fromAd(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    const src = (q.get("utm_source") || "").toLowerCase();
    if (q.has("fbclid") || ["meta", "facebook", "fb", "instagram", "ig"].includes(src)) {
      sessionStorage.setItem(AD_FLAG, "1");
    }
    return sessionStorage.getItem(AD_FLAG) === "1";
  } catch {
    return false;
  }
}

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.("/api/engagement", body)) return;
  } catch {}
  try {
    fetch("/api/engagement", { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {}
}

export default function ScrollTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const startedAt = Date.now();
    const ad = fromAd();
    const sid = sessionId();
    const referrer = (() => {
      try { return document.referrer ? new URL(document.referrer).hostname : ""; } catch { return ""; }
    })();
    let depth = 0;
    let lastSent = -1;
    let halfwayFired = false;

    const base = () => ({
      sessionId: sid,
      path: pathname,
      seconds: Math.round((Date.now() - startedAt) / 1000),
      depth,
      fromAd: ad,
      referrer,
    });

    // 1. Save the visit right away, even if they leave in two seconds.
    send({ ...base(), event: "view" });

    const measure = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const pct = scrollable <= 0 ? 100 : Math.round((window.scrollY / scrollable) * 100);
      depth = Math.max(depth, Math.min(100, pct));
    };

    // 2. Update the row at 25 / 50 / 75 / 100% scrolled.
    const onScroll = () => {
      measure();
      const step = Math.floor(depth / 25) * 25;
      if (step > lastSent && step > 0) {
        lastSent = step;
        send({ ...base(), event: "scroll" });
      }
      if (!halfwayFired && depth >= 50) {
        halfwayFired = true;
        const w = window as any;
        try { w.fbq?.("trackCustom", "Scroll50", { path: pathname, from_ad: ad }); } catch {}
        try { w.gtag?.("event", "scroll_50", { page_path: pathname, from_ad: ad }); } catch {}
      }
    };

    // 3. Save time on page when they switch away or close (in-app browsers often only
    //    fire visibilitychange, so both are used).
    const onLeave = () => { measure(); send({ ...base(), event: "leave" }); };
    const onVisibility = () => { if (document.visibilityState === "hidden") onLeave(); };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onLeave);
      onLeave(); // moving to another page inside the site
    };
  }, [pathname]);

  return null;
}
