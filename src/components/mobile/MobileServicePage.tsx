import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import type { ServiceContent } from "@/content/mobilePages";
import MobilePageBar from "./MobilePageBar";
import MobileFooter from "./MobileFooter";
import ServiceOffer from "./ServiceOffer";
import { mPath } from "./contact";

const OTHER_SERVICES: { slug: ServiceContent["slug"]; label: string }[] = [
  { slug: "kundli-matching", label: "Kundli matching" },
  { slug: "lal-kitab-remedies", label: "Lal Kitab remedies" },
  { slug: "career-astrology", label: "Career astrology" },
];

export default function MobileServicePage({ c }: { c: ServiceContent }) {
  const book = `/book?pkg=${c.pkg}`;
  return (
    <div className="m-root m-sky">
      <div className="m-sun" aria-hidden="true" style={{ top: 70, right: -120, width: 230, height: 230, opacity: 0.55, background: "radial-gradient(circle at 40% 40%, #FFE2A8 0%, #FFB45E 36%, #E8713F 64%, rgba(200,80,50,0) 72%)" }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 1100, left: -60, width: 240, height: 240, background: "#FF5FA2", filter: "blur(60px)", opacity: 0.3 }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 2100, right: -60, width: 240, height: 240, background: "#8F6BFF", filter: "blur(60px)", opacity: 0.3 }} />

      <div className="m-content m-stack" style={{ padding: "14px 14px 0", gap: 0 }}>
        <MobilePageBar label={c.accent} />

        {/* Hero */}
        <section className="m-stack" style={{ padding: c.heroImage ? "16px 8px 36px" : "44px 8px 36px", gap: 18 }}>
          {c.heroImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.heroImage.src} alt={c.heroImage.alt} width={720} height={540} fetchPriority="high"
              style={{ width: "100%", height: "auto", maxHeight: "34vh", objectFit: "cover", borderRadius: 24, display: "block", boxShadow: "0 12px 40px rgba(0,0,0,.3)" }} />
          )}
          <span className="m-glass" style={{ alignSelf: "flex-start", padding: "8px 14px", borderRadius: 16, fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>
            {c.eyebrow}
          </span>
          <h1 className="m-h1" style={{ fontSize: 36 }}>
            {c.title} <span className="m-accent">{c.accent}</span>
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: "#F6E6F2" }}>{c.intro}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {c.chips.map((t) => (
              <span key={t} className="m-glass" style={{ padding: "8px 12px", borderRadius: 14, fontSize: 13, fontWeight: 700 }}>{t}</span>
            ))}
          </div>
          <ServiceOffer slug={c.slug} pkg={c.pkg} bookHref={book} bookLabel={c.bookLabel}
            whatsappText={c.whatsappText || `Hi, I have a question about ${c.accent.toLowerCase()} before booking.`} />
        </section>

        {/* Pillars */}
        <section className="m-stack" style={{ padding: "28px 8px", gap: 14 }} aria-labelledby="svc-pillars">
          <span className="m-eyebrow">{c.pillarsEyebrow}</span>
          <h2 id="svc-pillars" className="m-h2">{c.pillarsTitle}</h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#EBD9E6" }}>{c.pillarsSub}</p>
          {c.pillars.map((p) => (
            <div key={p.title} className="m-glass m-stack" style={{ borderRadius: 22, padding: "16px 18px", gap: 4 }}>
              <span style={{ fontSize: 16, fontWeight: 800 }}>{p.title}</span>
              <span style={{ fontSize: 14, lineHeight: 1.55, color: "#F6E6F2" }}>{p.desc}</span>
            </div>
          ))}
        </section>

        {/* Extra block */}
        {c.extra && (
          <section className="m-stack" style={{ padding: "28px 8px", gap: 14 }}>
            <div className="m-glass m-stack" style={{ borderRadius: 28, padding: "24px 20px", gap: 14 }}>
              <h2 className="m-h2" style={{ fontSize: 26 }}>{c.extra.title}</h2>
              {c.extra.body && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: "#F6E6F2" }}>{c.extra.body}</p>}
              {c.extra.bullets.map((b) => (
                <div key={b.title} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ width: 24, height: 24, borderRadius: 12, background: "rgba(255,213,140,.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                    <Check size={14} strokeWidth={3} color="#FFD58C" aria-hidden="true" />
                  </span>
                  <span style={{ fontSize: 15, lineHeight: 1.55 }}>
                    <strong style={{ fontWeight: 800 }}>{b.title}:</strong> <span style={{ color: "#F6E6F2" }}>{b.desc}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Questions answered */}
        {c.questions && (
          <section className="m-stack" style={{ padding: "28px 8px", gap: 12 }}>
            <span className="m-eyebrow">In your session</span>
            <h2 className="m-h2">{c.questionsTitle}</h2>
            {c.questions.map((q, i) => (
              <div key={q} className="m-glass" style={{ borderRadius: 20, padding: "14px 16px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                <span style={{ fontFamily: "var(--m-serif)", fontSize: 22, fontWeight: 600, color: "#FFD58C", lineHeight: 1.1, width: 20 }}>{i + 1}</span>
                <span style={{ fontSize: 15, lineHeight: 1.55 }}>{q}</span>
              </div>
            ))}
          </section>
        )}

        {/* FAQ */}
        {c.faqs.length > 0 && (
          <section className="m-stack" style={{ padding: "28px 8px", gap: 10 }} aria-labelledby="svc-faq">
            <h2 id="svc-faq" className="m-h2" style={{ marginBottom: 6 }}>Questions, <span className="m-accent">answered</span></h2>
            {c.faqs.map((f) => (
              <details key={f.q} className="m-glass m-faq" style={{ borderRadius: 20 }}>
                <summary style={{ minHeight: 60, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>
                  {f.q}
                  <Plus className="m-faq-plus" size={18} strokeWidth={2.4} aria-hidden="true" />
                </summary>
                <p style={{ margin: 0, padding: "0 18px 18px", fontSize: 15, lineHeight: 1.6, color: "#F6E6F2" }}>{f.a}</p>
              </details>
            ))}
          </section>
        )}

        {/* Closing CTA */}
        <section className="m-stack" style={{ padding: "44px 8px 40px", gap: 16, textAlign: "center", alignItems: "center" }}>
          <div aria-hidden="true" style={{ width: 72, height: 72, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #FFF8E6 0%, #F3E3C0 55%, #CDB98F 100%)", boxShadow: "0 0 60px rgba(255,236,190,.5)" }} />
          <h2 className="m-h2">{c.closingTitle}</h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#E9DDF2" }}>{c.closingBody}</p>
          <Link href={book} className="m-btn" style={{ width: "100%" }}>{c.closingLabel}</Link>
        </section>

        <nav aria-label="Other services" className="m-stack" style={{ padding: "0 8px 32px", gap: 8 }}>
          <span className="m-eyebrow" style={{ color: "#DCC6D6" }}>Other services</span>
          {OTHER_SERVICES.filter((s) => s.slug !== c.slug).map((s) => (
            <Link key={s.slug} href={mPath(`/services/${s.slug}`)} className="m-glass" style={{ minHeight: 56, borderRadius: 18, padding: "0 18px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 15, fontWeight: 700 }}>
              {s.label}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
      <div className="m-content">
        <MobileFooter />
      </div>
    </div>
  );
}
