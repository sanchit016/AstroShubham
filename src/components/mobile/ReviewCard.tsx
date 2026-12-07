import Link from "next/link";
import type { Review } from "./reviews";
import { mPath } from "./contact";

// Home-page cards show at most this many lines of a review, so every card is the same height.
const CLAMP_LINES = 5;
const CLAMP_CHARS = 190; // longer than this usually needs more than five lines at 290px

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} style={{ display: "flex", gap: 3 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill={i <= rating ? "#FFD58C" : "none"} stroke="#FFD58C" strokeWidth={i <= rating ? 0 : 1.5} />
        </svg>
      ))}
    </span>
  );
}

/** `compact` is for the home-page strip: fixed height, review cut to a few lines with a link to read the rest. */
export default function ReviewCard({ r, width, compact = false }: { r: Review; width?: number; compact?: boolean }) {
  const cut = compact && r.quote.length > CLAMP_CHARS;
  return (
    <article
      className="m-glass m-stack"
      style={{
        flex: width ? `0 0 ${width}px` : undefined,
        height: compact ? 304 : undefined,
        boxSizing: "border-box",
        borderRadius: 26,
        padding: 24,
        gap: 14,
        scrollSnapAlign: "start",
      }}
    >
      <Stars rating={r.rating} />
      <div className="m-stack" style={{ gap: 6, flex: "0 0 auto" }}>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--m-serif)",
            fontSize: 16,
            lineHeight: 1.6,
            flexShrink: 0,
            ...(compact
              ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: cut ? CLAMP_LINES - 1 : CLAMP_LINES, overflow: "hidden" }
              : {}),
          }}
        >
          {r.quote}
        </p>
        {cut && (
          <Link href={mPath("/reviews")} style={{ fontSize: 13, fontWeight: 600, color: "#FFD58C" }}>
            Read full review
          </Link>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: "auto", paddingTop: 16, borderTop: "1px solid rgba(255,255,255,.2)" }}>
        <span className="m-stack" style={{ gap: 4, minWidth: 0 }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>{r.name}</span>
          <span style={{ fontSize: 12, color: "#F1DDEB" }}>{r.role}</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 9px", borderRadius: 10, background: "rgba(255,213,140,.18)", fontSize: 11, fontWeight: 700, color: "#FFD58C", whiteSpace: "nowrap" }}>✓ Verified</span>
      </div>
    </article>
  );
}
