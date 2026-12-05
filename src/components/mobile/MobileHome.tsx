"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, Heart, TrendingUp, Home, Plus } from "lucide-react";
import { getPackage, formatPrice } from "@/lib/pricing";
import { useCurrency } from "@/lib/useCurrency";
import { useSlots, useVisitorTimeZone, fmtDayShort, fmtTime } from "./slots";
import { whatsappLink, CONTACT_EMAIL, MOBILE_HOME } from "./contact";

const STAR_PATH = "M12 2 L13.8 10.2 L22 12 L13.8 13.8 L12 22 L10.2 13.8 L2 12 L10.2 10.2 Z";

const TOPICS = [
  { title: "Marriage & kundli matching", pkg: "marriage", topic: "Marriage & kundli matching", icon: "rings" },
  { title: "Career & business", pkg: "general", topic: "Career & business", icon: "trend" },
  { title: "Health & peace of mind", pkg: "general", topic: "Health & peace of mind", icon: "heart" },
  { title: "Family & children", pkg: "general", topic: "Family & children", icon: "home" },
] as const;

const FAQS = [
  {
    q: "Can I book for my son, daughter or parents?",
    a: "Yes. Many families abroad book for relatives in India or for a prospective match. Share their birth details when you book, and you can discuss more than one chart in your session.",
  },
  {
    q: "What if I don't know my exact birth time?",
    a: "That's fine. Tick “I don't know my exact birth time” when booking and give an approximate time if you have one. Shubham will work with what's available.",
  },
  {
    q: "How do I pay from Canada, the USA or the UK?",
    a: "International clients pay in USD or CAD with PayPal or a card. Clients in India pay in rupees with UPI, cards or net banking through Razorpay.",
  },
  {
    q: "Can I reschedule my session?",
    a: `Yes, free of charge up to 24 hours before your session. Reply to your confirmation email or write to ${CONTACT_EMAIL}.`,
  },
];

function TopicIcon({ kind }: { kind: string }) {
  const common = { size: 30, strokeWidth: 1.8, color: "#FFC98A", "aria-hidden": true } as const;
  if (kind === "rings")
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFC98A" strokeWidth="1.8" aria-hidden="true">
        <circle cx="9" cy="12" r="5" />
        <circle cx="15" cy="12" r="5" />
      </svg>
    );
  if (kind === "trend") return <TrendingUp {...common} />;
  if (kind === "heart") return <Heart {...common} />;
  return <Home {...common} />;
}

function viewFullSite() {
  document.cookie = "astro_view=desktop; path=/; max-age=2592000; samesite=lax";
  window.location.href = "/";
}

export default function MobileHome() {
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

  const secondaryPrice = (pkg: ReturnType<typeof getPackage>) =>
    currency === "INR" ? null : `${formatPrice(pkg, "INR")} in India`;

  return (
    <div className="m-root m-sky">
      {/* Sky decorations */}
      <div className="m-sun" aria-hidden="true" style={{ top: 150, right: -70, width: 280, height: 280, opacity: 0.85, background: "radial-gradient(circle at 40% 40%, #FFE2A8 0%, #FFB45E 36%, #E8713F 64%, rgba(200,80,50,0) 72%)" }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 980, left: -60, width: 240, height: 240, background: "#FFB36B", filter: "blur(50px)", opacity: 0.35 }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 1600, right: -80, width: 260, height: 260, background: "#FF5FA2", filter: "blur(60px)", opacity: 0.3 }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 2300, left: -40, width: 220, height: 220, background: "#8F6BFF", filter: "blur(60px)", opacity: 0.35 }} />
      {[
        [2600, 40, 0], [2700, 310, 1], [2860, 200, 2], [3150, 70, 0.5], [3300, 340, 1.6], [3520, 150, 2.4],
      ].map(([top, left, delay], i) => (
        <span key={i} className="m-star" aria-hidden="true" style={{ top, left, animationDelay: `${delay}s` }} />
      ))}

      <div className="m-content">
        {/* Header */}
        <header className="m-glass" style={{ margin: "14px 14px 0", height: 60, borderRadius: 30, padding: "0 8px 0 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href={MOBILE_HOME} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--m-serif)", fontSize: 23 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} fill="#FFFFFF" /></svg>
            AstroShubham
          </Link>
          <Link href="/book" className="m-icon-btn" style={{ width: "auto", padding: "0 16px", fontSize: 14, fontWeight: 700 }}>
            Book
          </Link>
        </header>

        {/* Hero */}
        <section className="m-wrap m-stack" style={{ padding: "64px 22px 56px", gap: 20 }}>
          <span className="m-glass" style={{ alignSelf: "flex-start", height: 36, padding: "0 14px", borderRadius: 18, display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} fill="#FFC98A" /></svg>
            Vedic &amp; Lal Kitab
          </span>
          <h1 className="m-h1">
            Clarity for life&apos;s <span className="m-accent">big decisions</span>
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, fontWeight: 500, color: "#E6D5E2", maxWidth: 320 }}>
            Private video consultations with Shubham Chhabra, for families in the USA, Canada, UK, Australia and India.
          </p>

          {next && (
            <Link href="/book" className="m-glass" style={{ alignSelf: "flex-start", minHeight: 44, padding: "0 16px 0 14px", borderRadius: 22, display: "flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 500, color: "#F6E6F2" }}>
              <span className="m-live" />
              <span>
                Next opening <strong style={{ color: "#fff", fontWeight: 700 }}>{fmtDayShort(next.startTime, tz)}, {fmtTime(next.startTime, tz)}</strong> your time
              </span>
            </Link>
          )}

          <div ref={heroCtaRef} className="m-stack" style={{ gap: 12, marginTop: 8 }}>
            <Link href="/book" className="m-btn" style={{ height: 58, borderRadius: 29, fontSize: 17 }}>
              Book a consultation <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="m-glass m-btn-ghost" style={{ height: 58, borderRadius: 29, fontSize: 17 }}>
                <MessageCircle size={20} aria-hidden="true" /> Message on WhatsApp
              </a>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
            {["45–60 min", "Google Meet", "Your time zone", "Unlimited questions"].map((t) => (
              <span key={t} className="m-glass" style={{ padding: "8px 12px", borderRadius: 14, fontSize: 13, fontWeight: 700 }}>{t}</span>
            ))}
          </div>
        </section>

        {/* Topics */}
        <section className="m-wrap m-stack" style={{ padding: "40px 22px", gap: 16 }} aria-labelledby="topics-h">
          <h2 id="topics-h" className="m-h2">What&apos;s on <span className="m-accent">your mind?</span></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            {TOPICS.map((t) => (
              <Link
                key={t.title}
                href={`/book?pkg=${t.pkg}&topic=${encodeURIComponent(t.topic)}`}
                className="m-glass"
                style={{ height: 150, borderRadius: 26, padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between" }}
              >
                <TopicIcon kind={t.icon} />
                <span style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.25 }}>{t.title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Sessions */}
        <section className="m-wrap m-stack" style={{ padding: "40px 22px", gap: 16 }} aria-labelledby="sessions-h">
          <h2 id="sessions-h" className="m-h2">Choose your <span className="m-accent">session</span></h2>
          {[
            { pkg: general, featured: true, title: "General consultation", desc: "45 minutes. Career, health, family, money — ask anything." },
            { pkg: marriage, featured: false, title: "Marriage matching for couples", desc: "60 minutes. Both kundlis compared — Gun Milan, Manglik check and simple remedies." },
          ].map(({ pkg, featured, title, desc }) => (
            <div key={pkg.id} className="m-glass m-stack" style={{ borderRadius: 30, padding: 24, gap: 12, ...(featured ? { border: "1.5px solid rgba(255,214,140,.75)" } : {}) }}>
              {featured && (
                <span style={{ alignSelf: "flex-start", padding: "6px 12px", borderRadius: 12, background: "#FFD58C", color: "#1E0F26", fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>Most booked</span>
              )}
              <span style={{ fontSize: 21, fontWeight: 800 }}>{title}</span>
              <span style={{ fontSize: 15, lineHeight: 1.55, fontWeight: 500, color: "#E6D5E2" }}>{desc}</span>
              <span style={{ fontFamily: "var(--m-serif)", fontSize: 42, fontWeight: 600, lineHeight: 1 }}>
                {formatPrice(pkg, currency)}{" "}
                {secondaryPrice(pkg) && <span style={{ fontFamily: "var(--m-sans)", fontSize: 14, fontWeight: 600, color: "#E6D5E2" }}>· {secondaryPrice(pkg)}</span>}
              </span>
              <Link href={`/book?pkg=${pkg.id}`} className={featured ? "m-btn" : "m-btn-outline"} style={{ height: 54, borderRadius: 27, fontSize: 16 }}>
                Book this session
              </Link>
            </div>
          ))}
          <p className="m-faint" style={{ margin: 0, fontSize: 13 }}>Prices are shown in your currency.</p>
        </section>

        {/* How it works */}
        <section className="m-wrap m-stack" style={{ padding: "48px 22px 40px", gap: 14 }} aria-labelledby="how-h">
          <h2 id="how-h" className="m-h2" style={{ marginBottom: 4 }}>Three <span className="m-accent">simple</span> steps</h2>
          {[
            ["Pick a time", "Slots shown in your own time zone"],
            ["Share birth details", "Date, time and place — kept private"],
            ["Join on Google Meet", "Your link arrives by email"],
          ].map(([t, d], i) => (
            <div key={t} className="m-glass" style={{ borderRadius: 24, padding: "18px 20px", display: "flex", gap: 16, alignItems: "center" }}>
              <span style={{ fontFamily: "var(--m-serif)", fontSize: 36, fontWeight: 600, color: "#FFD58C", width: 30 }}>{i + 1}</span>
              <span className="m-stack" style={{ gap: 2 }}>
                <span style={{ fontSize: 17, fontWeight: 800 }}>{t}</span>
                <span style={{ fontSize: 14, lineHeight: 1.5, color: "#F6E6F2" }}>{d}</span>
              </span>
            </div>
          ))}
        </section>

        {/* About */}
        <section className="m-wrap" style={{ padding: "40px 22px" }} aria-labelledby="about-h">
          <div className="m-glass m-stack" style={{ borderRadius: 32, padding: "28px 24px", gap: 16 }}>
            <span className="m-eyebrow">About</span>
            <h2 id="about-h" className="m-h2">Meet <span className="m-accent">Shubham</span></h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: "#F6E6F2" }}>
              Over ten years of studying Vedic astrology and Lal Kitab. He reads your chart in plain words and gives practical, calm guidance.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["No scare tactics", "No costly gemstones", "Simple home remedies", "Speaks English, Hindi & Punjabi"].map((t) => (
                <span key={t} style={{ padding: "9px 13px", borderRadius: 14, background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.3)", fontSize: 13, fontWeight: 700 }}>{t}</span>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 14, fontWeight: 600 }}>
              <Link href="/services/kundli-matching" className="m-link-gold">Kundli matching →</Link>
              <Link href="/services/lal-kitab-remedies" className="m-link-gold">Lal Kitab remedies →</Link>
              <Link href="/services/career-astrology" className="m-link-gold">Career astrology →</Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="m-wrap m-stack" style={{ padding: "40px 22px", gap: 10 }} aria-labelledby="faq-h">
          <h2 id="faq-h" className="m-h2" style={{ marginBottom: 8 }}>Questions, <span className="m-accent">answered</span></h2>
          {FAQS.map((f) => (
            <details key={f.q} className="m-glass m-faq" style={{ borderRadius: 20 }}>
              <summary style={{ minHeight: 60, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>
                {f.q}
                <Plus className="m-faq-plus" size={18} strokeWidth={2.4} aria-hidden="true" />
              </summary>
              <p style={{ margin: 0, padding: "0 18px 18px", fontSize: 15, lineHeight: 1.6, color: "#F6E6F2" }}>{f.a}</p>
            </details>
          ))}
        </section>

        {/* Final CTA */}
        <section className="m-wrap m-stack" style={{ padding: "64px 22px 48px", alignItems: "center", gap: 18, textAlign: "center" }}>
          <div aria-hidden="true" style={{ width: 84, height: 84, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFF8E6 0%, #F3E3C0 55%, #CDB98F 100%)", boxShadow: "0 0 60px rgba(255,236,190,.55)" }} />
          <h2 className="m-h2" style={{ fontSize: 34 }}>Ready when <span className="m-accent">you are</span></h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "#E9DDF2", maxWidth: 300 }}>
            Book a time{wa ? ", or send a message first. We usually reply within a few hours." : " that suits you. Slots are shown in your own time zone."}
          </p>
          <Link href="/book" className="m-btn" style={{ width: "100%", height: 58, borderRadius: 29, fontSize: 17, background: "linear-gradient(90deg, #FFD58C, #FF9270, #F2607C)" }}>
            Book a consultation
          </Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="m-glass m-btn-ghost" style={{ width: "100%", height: 58, borderRadius: 29, fontSize: 17 }}>
              Message on WhatsApp
            </a>
          )}
        </section>

        <footer className="m-stack" style={{ padding: "24px 22px calc(110px + env(safe-area-inset-bottom))", gap: 10, borderTop: "1px solid rgba(255,255,255,.12)", color: "#CFC6E6", fontSize: 14 }}>
          <span style={{ fontFamily: "var(--m-serif)", fontSize: 24, color: "#fff" }}>AstroShubham</span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund">Refunds</Link>
          </span>
          <button type="button" onClick={viewFullSite} style={{ alignSelf: "flex-start", minHeight: 44, padding: 0, border: 0, background: "transparent", color: "#CFC6E6", fontSize: 14, textDecoration: "underline" }}>
            View full site
          </button>
        </footer>
      </div>

      {/* Sticky book bar: appears once the hero buttons scroll out of view */}
      <div className="m-sticky m-glass-strong" data-show={showSticky} aria-hidden={!showSticky}>
        <span className="m-stack" style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>From {formatPrice(general, currency)} · 45 min</span>
          {next && (
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#EBD9E6" }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: "#8CF0AA" }} />
              Next: {fmtDayShort(next.startTime, tz)}, {fmtTime(next.startTime, tz)}
            </span>
          )}
        </span>
        <Link href="/book" className="m-btn" tabIndex={showSticky ? 0 : -1} style={{ height: 52, padding: "0 24px", borderRadius: 26, fontSize: 15 }}>
          Book now
        </Link>
      </div>
    </div>
  );
}
