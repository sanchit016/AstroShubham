import Link from "next/link";
import { CONTACT_EMAIL, mPath } from "./contact";

export default function MobileFooter() {
  return (
    <footer className="m-stack" style={{ padding: "24px 22px calc(40px + env(safe-area-inset-bottom))", gap: 10, borderTop: "1px solid rgba(255,255,255,.12)", color: "#CFC6E6", fontSize: 14 }}>
      <span style={{ fontFamily: "var(--m-serif)", fontSize: 22, color: "#fff" }}>AstroShubham</span>
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      <span style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        <Link href={mPath("/privacy")}>Privacy</Link>
        <Link href={mPath("/terms")}>Terms</Link>
        <Link href={mPath("/refund")}>Refunds</Link>
        <Link href={mPath("/reviews")}>Reviews</Link>
      </span>
    </footer>
  );
}
