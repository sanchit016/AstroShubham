"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { CURRENCY_SYMBOLS, getPackage, type CurrencyCode } from "@/lib/pricing";
import { setGlobalCurrency, useCurrency, useCurrencyOptions } from "@/lib/useCurrency";
import { trackEvent } from "@/lib/analytics";
import { sessionId } from "@/components/ScrollTracker";
import { whatsappLink } from "./contact";

function logClick(path: string) {
  try {
    const sid = sessionId();
    const body = JSON.stringify({ sessionId: sid, path, event: "click", seconds: 0, fromAd: sessionStorage.getItem("astro_from_ad") === "1", referrer: "" });
    navigator.sendBeacon?.("/api/engagement", body);
  } catch {}
}

function fbqCustom(name: string, params: Record<string, unknown>) {
  try {
    const w = window as unknown as { fbq?: (...a: unknown[]) => void };
    w.fbq?.("trackCustom", name, params);
  } catch {}
}

/** Price + booking + WhatsApp block for a service page, with a sticky book bar whenever the block is off screen
 *  (before it, on a phone's first screen, and after scrolling past it). */
export default function ServiceOffer({ slug, pkg, bookHref, bookLabel, whatsappText }: {
  slug: string;
  pkg: string;
  bookHref: string;
  bookLabel: string;
  whatsappText: string;
}) {
  const p = getPackage(pkg);
  const cur: CurrencyCode = useCurrency();
  const options = useCurrencyOptions();
  const [showBar, setShowBar] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const price = `${CURRENCY_SYMBOLS[cur]}${p.prices[cur].toLocaleString(cur === "INR" ? "en-IN" : "en-US")}`;
  const wa = whatsappLink(whatsappText);

  const onBook = (where: string) => {
    trackEvent("service_book_click", { service: slug, where });
    fbqCustom("BookClick", { service: slug, where });
    logClick(`/services/${slug}/book-click-${where}`);
  };
  const onWhatsApp = () => {
    trackEvent("whatsapp_click", { service: slug });
    fbqCustom("WhatsAppClick", { service: slug });
    logClick(`/services/${slug}/whatsapp-click`);
  };

  return (
    <>
      <div ref={ref} className="m-stack" style={{ gap: 10, marginTop: 4 }}>
        <div className="m-glass" style={{ borderRadius: 20, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div className="m-stack" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#EBD9E6" }}>{p.durationMinutes}-min Google Meet</span>
            <span style={{ fontSize: 13, color: "#EBD9E6" }}>Your time zone · family can join</span>
          </div>
          <div className="m-stack" style={{ gap: 8, alignItems: "flex-end" }}>
            <span style={{ fontFamily: "var(--m-serif)", fontSize: 30, fontWeight: 600, color: "#FFD58C", lineHeight: 1 }}>{price}</span>
            <div role="radiogroup" aria-label="Currency" style={{ display: "flex", gap: 4, padding: 3, borderRadius: 12, background: "rgba(255,255,255,.12)" }}>
              {options.map((c) => (
                <button key={c} type="button" role="radio" aria-checked={c === cur}
                  onClick={() => { setGlobalCurrency(c); trackEvent("currency_change", { currency: c, where: slug }); }}
                  style={{ minWidth: 44, minHeight: 32, padding: "4px 8px", border: 0, borderRadius: 9, fontSize: 12, fontWeight: 800, cursor: "pointer",
                    background: c === cur ? "#FFD58C" : "transparent", color: c === cur ? "#3A1838" : "#fff" }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Link href={bookHref} className="m-btn" onClick={() => onBook("hero")}>
          {bookLabel} <ArrowRight size={18} aria-hidden="true" />
        </Link>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" onClick={onWhatsApp}
            style={{ minHeight: 50, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 700, color: "#fff", background: "rgba(37,211,102,.18)", border: "1px solid rgba(37,211,102,.55)" }}>
            <MessageCircle size={18} aria-hidden="true" /> Questions first? Ask on WhatsApp
          </a>
        )}
      </div>

      <div aria-hidden={!showBar}
        style={{ position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 50, transition: "transform .25s ease, opacity .25s ease", transform: showBar ? "translateY(0)" : "translateY(140%)", opacity: showBar ? 1 : 0, pointerEvents: showBar ? "auto" : "none" }}>
        <Link href={bookHref} className="m-btn" tabIndex={showBar ? 0 : -1} onClick={() => onBook("sticky")}
          style={{ width: "100%", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
          {bookLabel} · {price} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}
