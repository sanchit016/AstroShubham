"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, Plus } from "lucide-react";
import { getPackage, formatPrice } from "@/lib/pricing";
import { useCurrency } from "@/lib/useCurrency";
import { useSlots, useVisitorTimeZone, fmtDayShort, fmtTime } from "./slots";
import { whatsappLink, CONTACT_EMAIL } from "./contact";
import { TOPICS, FAQS, viewFullSite } from "./homeContent";

// Minimal black glass version of the mobile home page, previewed at /progress_2.

const HOME = "/progress_2";

export default function MobileHomeDark() {
  const currency = useCurrency();
  const tz = useVisitorTimeZone();
  const { slots } = useSlots("general");
  const next = slots[0];
  const general = getPackage("general");
  const marriage = getPackage("marriage");
  const wa = whatsappLink();

  const heroCtaRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    const el = heroCtaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const inIndia = (pkg: ReturnType<typeof getPackage>) => (currency === "INR" ? null : `${formatPrice(pkg, "INR")} in India`);

  return (
    <div className="m-root m-black">
      <div className="m-orb" aria-hidden="true" style={{ top: 40, right: -90, width: 300, height: 300, background: "radial-gradient(circle, rgba(232,196,138,.22), rgba(232,196,138,0) 70%)" }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 1150, left: -120, width: 320, height: 320, background: "radial-gradient(circle, rgba(255,255,255,.08), rgba(255,255,255,0) 70%)" }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 2300, right: -100, width: 300, height: 300, background: "radial-gradient(circle, rgba(232,196,138,.14), rgba(232,196,138,0) 70%)" }} />

      <div className="m-content">
        {/* Header */}
        <header className="m-gb" style={{ margin: "12px 12px 0", height: 56, borderRadius: 28, padding: "0 6px 0 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href={HOME} style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>AstroShubham</Link>
          <Link href="/book" style={{ height: 44, padding: "0 18px", borderRadius: 22, background: "rgba(255,255,255,.06)", display: "flex", alignItems: "center", fontSize: 14, fontWeight: 600 }}>
            Book
          </Link>
        </header>

        {/* Hero */}
        <section className="m-stack" style={{ padding: "88px 24px 64px", gap: 22 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".16em", textTransform: "uppercase", color: "#9A9A9A" }}>Vedic · Lal Kitab</span>
          <h1 className="m-h1" style={{ fontSize: 44, lineHeight: 1.12 }}>Clarity for life&apos;s big decisions.</h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: "#A8A8A8" }}>
            Private video consultations with Shubham Chhabra, for families in the USA, Canada, UK, Australia and India.
          </p>
          {next && (
            <Link href="/book" className="m-gb" style={{ alignSelf: "flex-start", minHeight: 44, padding: "0 16px 0 14px", borderRadius: 22, display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#D8D8D8" }}>
              <span className="m-live" />
              <span>
                Next opening <strong style={{ color: "#F2F2F2", fontWeight: 600 }}>{fmtDayShort(next.startTime, tz)}, {fmtTime(next.startTime, tz)}</strong> your time
              </span>
            </Link>
          )}
          <div ref={heroCtaRef} className="m-stack" style={{ gap: 10, marginTop: 10 }}>
            <Link href="/book" className="m-btn-light">
              Book a consultation <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="m-gb" style={{ height: 56, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 500 }}>
                <MessageCircle size={18} aria-hidden="true" /> Message on WhatsApp
              </a>
            )}
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 8, fontSize: 13, color: "#8C8C8C", flexWrap: "wrap" }}>
            <span>45–60 min</span>
            <span>Google Meet</span>
            <span>Your time zone</span>
          </div>
        </section>

        {/* Topics */}
        <section className="m-stack" style={{ padding: "32px 24px", gap: 10 }} aria-labelledby="d-topics">
          <h2 id="d-topics" className="m-h2" style={{ fontSize: 28, marginBottom: 10 }}>What&apos;s on your mind</h2>
          {TOPICS.map((t) => (
            <Link
              key={t.title}
              href={`/book?pkg=${t.pkg}&topic=${encodeURIComponent(t.topic)}`}
              className="m-gb"
              style={{ height: 64, borderRadius: 18, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 16, fontWeight: 500 }}
            >
              {t.title}
              <span style={{ color: "#6E6E6E" }} aria-hidden="true">→</span>
            </Link>
          ))}
        </section>

        {/* Sessions */}
        <section className="m-stack" style={{ padding: "40px 24px", gap: 12 }} aria-labelledby="d-sessions">
          <h2 id="d-sessions" className="m-h2" style={{ fontSize: 28, marginBottom: 10 }}>Sessions</h2>
          {[
            { pkg: general, featured: true, title: "General consultation", desc: "45 minutes. Career, health, family, money — ask anything." },
            { pkg: marriage, featured: false, title: "Marriage matching for couples", desc: "60 minutes. Both kundlis compared — Gun Milan, Manglik check and simple remedies." },
          ].map(({ pkg, featured, title, desc }) => (
            <div key={pkg.id} className="m-gb m-stack" style={{ borderRadius: 24, padding: 24, gap: 10, ...(featured ? { borderColor: "rgba(232,196,138,.35)" } : {}) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
                {featured && <span style={{ fontSize: 12, fontWeight: 600, color: "#E8C48A", whiteSpace: "nowrap" }}>Most booked</span>}
              </div>
              <span style={{ fontSize: 14, lineHeight: 1.6, color: "#A8A8A8" }}>{desc}</span>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
                <span style={{ fontFamily: "var(--m-serif)", fontSize: 38, fontWeight: 500 }}>{formatPrice(pkg, currency)}</span>
                {inIndia(pkg) && <span style={{ fontSize: 13, color: "#8C8C8C" }}>{inIndia(pkg)}</span>}
              </div>
              <Link href={`/book?pkg=${pkg.id}`} className={featured ? "m-btn-light" : "m-btn-line"} style={{ height: 52, borderRadius: 26, fontSize: 15, marginTop: 4 }}>
                Book
              </Link>
            </div>
          ))}
          <p style={{ margin: 0, fontSize: 13, color: "#8C8C8C" }}>Prices are shown in your currency.</p>
        </section>

        {/* How it works */}
        <section className="m-stack" style={{ padding: "40px 24px" }} aria-labelledby="d-how">
          <h2 id="d-how" className="m-h2" style={{ fontSize: 28, marginBottom: 16 }}>How it works</h2>
          {[
            ["Pick a time", "Slots shown in your own time zone."],
            ["Share birth details", "Date, time and place. Kept private."],
            ["Join on Google Meet", "Your link arrives by email."],
          ].map(([t, d], i, arr) => (
            <div key={t} className="m-row-line" style={{ display: "flex", gap: 18, padding: "18px 0", ...(i === arr.length - 1 ? { borderBottom: "1px solid rgba(255,255,255,.08)" } : {}) }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#E8C48A", width: 22 }}>0{i + 1}</span>
              <span className="m-stack" style={{ gap: 4 }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}>{t}</span>
                <span style={{ fontSize: 14, lineHeight: 1.55, color: "#A8A8A8" }}>{d}</span>
              </span>
            </div>
          ))}
        </section>

        {/* About */}
        <section style={{ padding: "40px 24px" }} aria-labelledby="d-about">
          <div className="m-gb m-stack" style={{ borderRadius: 28, padding: "28px 24px", gap: 14 }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".16em", textTransform: "uppercase", color: "#9A9A9A" }}>About</span>
            <h2 id="d-about" className="m-h2" style={{ fontSize: 28 }}>Shubham Chhabra</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "#B5B5B5" }}>
              Over ten years of studying Vedic astrology and Lal Kitab. Plain words, practical guidance, calm remedies.
            </p>
            <div className="m-stack" style={{ gap: 10, marginTop: 4, fontSize: 14, color: "#D8D8D8" }}>
              <span>— No scare tactics</span>
              <span>— No costly gemstones</span>
              <span>— Simple remedies at home</span>
              <span>— Speaks English, Hindi &amp; Punjabi</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 4 }}>
              <Link href="/services/kundli-matching" className="m-link-gold" style={{ fontWeight: 500 }}>Kundli matching →</Link>
              <Link href="/services/lal-kitab-remedies" className="m-link-gold" style={{ fontWeight: 500 }}>Lal Kitab remedies →</Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="m-stack" style={{ padding: "40px 24px" }} aria-labelledby="d-faq">
          <h2 id="d-faq" className="m-h2" style={{ fontSize: 28, marginBottom: 16 }}>Questions</h2>
          {FAQS.map((f, i) => (
            <details key={f.q} className="m-faq m-row-line" style={i === FAQS.length - 1 ? { borderBottom: "1px solid rgba(255,255,255,.08)" } : undefined}>
              <summary style={{ minHeight: 60, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontSize: 15, fontWeight: 500, lineHeight: 1.4 }}>
                {f.q}
                <Plus className="m-faq-plus" size={18} color="#8C8C8C" aria-hidden="true" />
              </summary>
              <p style={{ margin: 0, paddingBottom: 18, fontSize: 14, lineHeight: 1.65, color: "#A8A8A8" }}>{f.a}</p>
            </details>
          ))}
        </section>

        {/* Final CTA */}
        <section className="m-stack" style={{ padding: "56px 24px 48px", gap: 14 }}>
          <h2 className="m-h2" style={{ fontSize: 34, lineHeight: 1.15 }}>Ready when you are.</h2>
          <p style={{ margin: "0 0 8px", fontSize: 15, lineHeight: 1.6, color: "#A8A8A8" }}>{wa ? "Book a time, or message us first." : "Book a time that suits you."}</p>
          <Link href="/book" className="m-btn-light">Book a consultation</Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="m-gb" style={{ height: 56, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 500 }}>
              Message on WhatsApp
            </a>
          )}
        </section>

        <footer className="m-stack m-row-line" style={{ padding: "24px 24px calc(110px + env(safe-area-inset-bottom))", gap: 10, fontSize: 13, color: "#8C8C8C" }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#F2F2F2" }}>AstroShubham</span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span style={{ display: "flex", gap: 18 }}>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund">Refunds</Link>
          </span>
          <button type="button" onClick={viewFullSite} style={{ alignSelf: "flex-start", minHeight: 44, padding: 0, border: 0, background: "transparent", color: "#8C8C8C", fontSize: 13, textDecoration: "underline" }}>
            View full site
          </button>
        </footer>
      </div>

      {/* Sticky book bar */}
      <div className="m-sticky m-gb-strong" data-show={showSticky} aria-hidden={!showSticky}>
        <span className="m-stack" style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>From {formatPrice(general, currency)} · 45 min</span>
          {next && (
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#A8A8A8" }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: "#78DC96" }} />
              Next: {fmtDayShort(next.startTime, tz)}, {fmtTime(next.startTime, tz)}
            </span>
          )}
        </span>
        <Link href="/book" className="m-btn-light" tabIndex={showSticky ? 0 : -1} style={{ height: 52, padding: "0 24px", borderRadius: 26, fontSize: 15 }}>
          Book now
        </Link>
      </div>
    </div>
  );
}
