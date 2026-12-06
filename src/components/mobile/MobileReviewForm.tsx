"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Lock } from "lucide-react";
import MobilePageBar from "./MobilePageBar";
import { MOCK_MODE } from "./demo";
import { mPath, MOBILE_HOME } from "./contact";

const SESSIONS = ["General consultation", "Marriage matching"];
const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function MobileReviewForm() {
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [session, setSession] = useState(SESSIONS[0]);
  const [quote, setQuote] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [initialOnly, setInitialOnly] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // "Priya Sharma" -> "Priya S." when the visitor keeps only their last initial.
  const shownName = () => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!initialOnly || parts.length < 2) return parts.join(" ");
    return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Please enter the email you booked with.");
    if (!rating) return setError("Please choose a rating.");
    if (quote.trim().length < 20) return setError("Please write a little more (at least 20 characters).");
    if (!name.trim()) return setError("Please add the name to show.");
    setSending(true);
    try {
      if (MOCK_MODE) {
        await new Promise((r) => setTimeout(r, 800));
      } else {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, rating, session, quote, name: shownName(), city }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || "Couldn't send your review.");
      }
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send your review.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="m-root m-dusk">
      <div className="m-orb" aria-hidden="true" style={{ top: -40, left: -110, width: 300, height: 300, background: "#FFB45E", filter: "blur(60px)", opacity: 0.3 }} />
      <div className="m-orb" aria-hidden="true" style={{ top: 820, right: -120, width: 300, height: 300, background: "#FF5FA2", filter: "blur(60px)", opacity: 0.28 }} />
      <div className="m-content m-stack" style={{ padding: "14px 14px calc(40px + env(safe-area-inset-bottom))", gap: 18 }}>
        <MobilePageBar label="Leave a review" />

        {sent ? (
          <div className="m-stack" style={{ padding: "40px 8px", alignItems: "center", textAlign: "center", gap: 16 }}>
            <span style={{ width: 76, height: 76, borderRadius: 38, background: "rgba(255,213,140,.16)", border: "1px solid rgba(255,213,140,.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={34} strokeWidth={2.6} color="#FFD58C" aria-hidden="true" />
            </span>
            <h1 className="m-h1-sm">Thank you<span className="m-accent">!</span></h1>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#EBD9E6" }}>Your review will appear on the site after a quick check.</p>
            <Link href={MOBILE_HOME} className="m-btn" style={{ width: "100%", marginTop: 8 }}>Back to home</Link>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="m-stack" style={{ gap: 18 }}>
            <div className="m-stack" style={{ padding: "16px 8px 0", gap: 8 }}>
              <h1 className="m-h1-sm">How was your <span className="m-accent">session?</span></h1>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#F6E6F2" }}>Your words help other families decide. It takes about a minute.</p>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 24, padding: 20, gap: 10 }}>
              <label htmlFor="r-email" className="m-label">Email you booked with</label>
              <input id="r-email" className="m-input" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <span style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "#DCC6D6" }}>
                <Lock size={13} aria-hidden="true" /> Only used to confirm you had a session. Never shown.
              </span>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 24, padding: 20, gap: 14 }}>
              <span id="r-rating" className="m-label">Your rating</span>
              <div role="radiogroup" aria-labelledby="r-rating" style={{ display: "flex", justifyContent: "space-between" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={rating === i}
                    aria-label={`${i} star${i > 1 ? "s" : ""}`}
                    onClick={() => setRating(i)}
                    style={{ width: 56, height: 56, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", ...(i <= rating ? { border: "1px solid rgba(255,213,140,.6)", background: "rgba(255,213,140,.14)" } : { border: "1px solid rgba(255,255,255,.3)", background: "rgba(255,255,255,.06)" }) }}
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill={i <= rating ? "#FFD58C" : "none"} stroke={i <= rating ? "none" : "#DCC6D6"} strokeWidth="1.5" />
                    </svg>
                  </button>
                ))}
              </div>
              {rating > 0 && <span style={{ fontSize: 13, color: "#FFD58C" }}>{rating} out of 5 · {RATING_WORDS[rating]}</span>}
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 24, padding: 20, gap: 12 }}>
              <span id="r-session" className="m-label">Which session did you have?</span>
              <div role="radiogroup" aria-labelledby="r-session" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {SESSIONS.map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={session === s} className="m-choice" onClick={() => setSession(s)} style={{ height: 44, padding: "0 16px", borderRadius: 22, fontSize: 14, fontWeight: 700 }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 24, padding: 20, gap: 10 }}>
              <label htmlFor="r-quote" className="m-label">Your review</label>
              <textarea id="r-quote" className="m-input" rows={5} maxLength={500} value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="What did you ask about, and how did the session help?" />
              <span style={{ alignSelf: "flex-end", fontSize: 12, color: "#C9AEC1" }}>{quote.length} / 500</span>
            </div>

            <div className="m-glass m-stack" style={{ borderRadius: 24, padding: 20, gap: 10 }}>
              <label htmlFor="r-name" className="m-label">Name to show</label>
              <input id="r-name" className="m-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Sharma" />
              <label htmlFor="r-city" className="m-label" style={{ marginTop: 4 }}>City, country <span style={{ fontWeight: 400, color: "#C9AEC1" }}>(optional)</span></label>
              <input id="r-city" className="m-input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Toronto, Canada" />
              <label style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 40, fontSize: 14, color: "#F1DDEB" }}>
                <input type="checkbox" checked={initialOnly} onChange={(e) => setInitialOnly(e.target.checked)} style={{ width: 20, height: 20, accentColor: "#FFD58C" }} />
                Show my first name and last initial only{name.trim().includes(" ") && initialOnly ? ` (${shownName()})` : ""}
              </label>
            </div>

            {error && (
              <div role="alert" style={{ borderRadius: 16, padding: "12px 16px", background: "rgba(255,120,120,.16)", border: "1px solid rgba(255,160,160,.5)", fontSize: 14, lineHeight: 1.5 }}>
                {error}
              </div>
            )}
            <button type="submit" className="m-btn" disabled={sending}>
              {sending ? <span className="m-spinner" aria-label="Sending" /> : null}
              {sending ? "Sending…" : "Submit review"}
            </button>
            <p style={{ margin: 0, padding: "0 12px", fontSize: 12, lineHeight: 1.6, color: "#DCC6D6", textAlign: "center" }}>
              Reviews appear after we check them against a real booking. <Link href={mPath("/privacy")} style={{ textDecoration: "underline" }}>Privacy</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
