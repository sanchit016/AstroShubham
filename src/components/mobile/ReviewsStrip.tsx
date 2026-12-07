"use client";

import Link from "next/link";
import ReviewCard, { Stars } from "./ReviewCard";
import { useReviews, MIN_REVIEWS_TO_SHOW } from "./reviews";
import { mPath } from "./contact";

/** Home page reviews section; hidden until there are enough real reviews. */
export default function ReviewsStrip() {
  const { reviews, average } = useReviews();
  if (reviews.length < MIN_REVIEWS_TO_SHOW || average === null) return null;
  return (
    <section aria-labelledby="reviews-h" className="m-stack" style={{ padding: "40px 0", gap: 24 }}>
      <div className="m-stack" style={{ padding: "0 22px", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 id="reviews-h" className="m-h2">What clients <span className="m-accent">say</span></h2>
          <Link href={mPath("/reviews")} style={{ minHeight: 44, display: "flex", alignItems: "center", fontSize: 14, fontWeight: 600, color: "#F1DDEB" }}>See all</Link>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: "var(--m-serif)", fontSize: 36, fontWeight: 600, lineHeight: 1 }}>{average.toFixed(1)}</span>
          <span className="m-stack" style={{ gap: 6 }}>
            <Stars rating={Math.round(average)} />
            <span style={{ fontSize: 13, lineHeight: 1, color: "#F1DDEB" }}>{reviews.length} verified review{reviews.length === 1 ? "" : "s"}</span>
          </span>
        </div>
      </div>
      <div className="m-scroll-x" style={{ padding: "0 22px", scrollPaddingLeft: 22 }}>
        {reviews.slice(0, 6).map((r) => (
          <ReviewCard key={r.id} r={r} width={290} compact />
        ))}
        <span aria-hidden="true" style={{ flex: "0 0 10px" }} />
      </div>
      <div style={{ padding: "0 22px", display: "flex", justifyContent: "flex-end" }}>
        <Link href={mPath("/reviews/new")} className="m-link-gold">Write a review →</Link>
      </div>
    </section>
  );
}
