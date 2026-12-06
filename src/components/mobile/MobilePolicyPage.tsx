import Link from "next/link";
import type { PolicyContent } from "@/content/mobilePages";
import MobilePageBar from "./MobilePageBar";
import MobileFooter from "./MobileFooter";
import { CONTACT_EMAIL, mPath } from "./contact";

/** Turns the contact email and policy names in the text into links. */
function linkify(text: string) {
  const parts = text.split(/(astroshubhamchhabra@gmail\.com|Refund & Cancellation Policy)/);
  return parts.map((part, i) => {
    if (part === CONTACT_EMAIL)
      return <a key={i} href={`mailto:${CONTACT_EMAIL}`} style={{ color: "#FFD58C", textDecoration: "underline" }}>{part}</a>;
    if (part === "Refund & Cancellation Policy")
      return <Link key={i} href={mPath("/refund")} style={{ color: "#FFD58C", textDecoration: "underline" }}>{part}</Link>;
    return part;
  });
}

export default function MobilePolicyPage({ c }: { c: PolicyContent }) {
  return (
    <div className="m-root m-dusk">
      <div className="m-orb" aria-hidden="true" style={{ top: 40, right: -80, width: 240, height: 240, background: "#FFB45E", filter: "blur(60px)", opacity: 0.3 }} />
      <div className="m-content m-stack" style={{ padding: "14px 14px 0", gap: 18 }}>
        <MobilePageBar label={c.title} />
        <div className="m-stack" style={{ padding: "20px 8px 0", gap: 8 }}>
          <h1 className="m-h1-sm">{c.title}</h1>
          <span style={{ fontSize: 13, color: "#DCC6D6" }}>{c.updated}</span>
          {c.lead && <p style={{ margin: "6px 0 0", fontSize: 16, lineHeight: 1.6, color: "#F6E6F2" }}>{c.lead}</p>}
        </div>
        {c.notice && (
          <div style={{ borderRadius: 22, padding: "16px 18px", background: "rgba(255,213,140,.12)", border: "1px solid rgba(255,213,140,.45)" }}>
            <strong style={{ display: "block", fontSize: 15, marginBottom: 6, color: "#FFD58C" }}>{c.notice.title}</strong>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#F6E6F2" }}>{c.notice.body}</p>
          </div>
        )}
        {c.sections.map((s) => (
          <section key={s.title} className="m-glass m-stack" style={{ borderRadius: 24, padding: "18px 20px", gap: 10 }}>
            <h2 style={{ fontFamily: "var(--m-sans)", fontSize: 17, fontWeight: 800 }}>{s.title}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p} style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: "#F6E6F2" }}>{linkify(p)}</p>
            ))}
            {s.bullets && (
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8 }}>
                {s.bullets.map((b) => (
                  <li key={b} style={{ fontSize: 15, lineHeight: 1.6, color: "#F6E6F2" }}>{linkify(b)}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <div style={{ height: 24 }} />
      </div>
      <div className="m-content">
        <MobileFooter />
      </div>
    </div>
  );
}
