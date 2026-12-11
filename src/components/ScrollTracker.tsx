"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Records one "scrolled 50%" event per page view. Sent to our own database (free), plus the
// Meta pixel and Google Analytics when they are loaded.
const AD_FLAG = "astro_from_ad";

function sessionId(): string {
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

export default function ScrollTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const startedAt = Date.now();
    const ad = fromAd();
    let sent = false;

    const onScroll = () => {
      if (sent) return;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (window.scrollY / scrollable < 0.5) return;
      sent = true;
      window.removeEventListener("scroll", onScroll);

      const payload = JSON.stringify({
        sessionId: sessionId(),
        path: pathname,
        seconds: Math.round((Date.now() - startedAt) / 1000),
        fromAd: ad,
        referrer: document.referrer ? new URL(document.referrer).hostname : "",
      });
      try {
        if (!navigator.sendBeacon?.("/api/engagement", payload)) {
          fetch("/api/engagement", { method: "POST", body: payload, keepalive: true }).catch(() => {});
        }
      } catch {}

      const w = window as any;
      try { w.fbq?.("trackCustom", "Scroll50", { path: pathname, from_ad: ad }); } catch {}
      try { w.gtag?.("event", "scroll_50", { page_path: pathname, from_ad: ad }); } catch {}
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return null;
}
