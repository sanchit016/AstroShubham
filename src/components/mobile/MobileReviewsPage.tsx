"use client";

import Link from "next/link";
import { PenLine } from "lucide-react";
import MobilePageBar from "./MobilePageBar";
import MobileFooter from "./MobileFooter";
import ReviewCard, { Stars } from "./ReviewCard";
import { useReviews } from "./reviews";
import { mPath } from "./contact";

export default function MobileReviewsPage() {
  const { loading, reviews, average } = useReviews();
  return (
    <div className="m-root m-dusk">
      <div className="m-orb" aria-hidden="true" style={{ top: 40, right: -80, width: 240, height: 240, background: "#FFB45E", filter: "blur(60px)", opacity: 0.3 }} />
      <div className="m-content m-stack" style={{ padding: "14px 14px 32px", gap: 18 }}>
        <MobilePageBar label="Client reviews" />
        <div className="m-stack" style={{ padding: "20px 8px 0", gap: 10 }}>
          <h1 className="m-h1-sm">What clients <span className="m-accent">say</span></h1>
          {reviews.length > 0 && average !== null && (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontFamily: "var(--m-serif)", fontSize: 34, fontWeight: 600, lineHeight: 1 }}>{average.toFixed(1)}</span>
              <span className="m-stack" style={{ gap: 6 }}>
                <Stars rating={Math.round(average)} />
                <span style={{ fontSize: 13, color: "#F1DDEB" }}>{reviews.length} verified review{reviews.length === 1 ? "" : "s"}</span>
              </span>
            </div>
          )}
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#EBD9E6" }}>Every review here is from a client with a paid session.</p>
        </div>

        <Link href={mPath("/reviews/new")} className="m-btn">
          <PenLine size={18} aria-hidden="true" /> Write a review
        </Link>

        {loading && <div className="m-glass" style={{ borderRadius: 24, padding: 24, textAlign: "center", color: "#EBD9E6" }}>Loading reviews…</div>}
        {!loading && reviews.length === 0 && (
          <div className="m-glass m-stack" style={{ borderRadius: 26, padding: 24, gap: 8 }}>
            <span style={{ fontSize: 17, fontWeight: 800 }}>Reviews are on their way</span>
            <span style={{ fontSize: 14, lineHeight: 1.6, color: "#EBD9E6" }}>We only show reviews from real, paid sessions. Had a consultation? Be one of the first to share how it went.</span>
          </div>
        )}
        {reviews.map((r) => (
          <ReviewCard key={r.id} r={r} />
        ))}
      </div>
      <div className="m-content">
        <MobileFooter />
      </div>
    </div>
  );
}
