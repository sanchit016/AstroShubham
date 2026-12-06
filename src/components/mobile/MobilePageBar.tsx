import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { MOBILE_HOME } from "./contact";

/** Top bar for the inner mobile pages: back to home, page name, Book. */
export default function MobilePageBar({ label }: { label: string }) {
  return (
    <header className="m-glass" style={{ height: 60, borderRadius: 30, padding: "0 8px", display: "flex", alignItems: "center", gap: 10 }}>
      <Link href={MOBILE_HOME} aria-label="Back to home" className="m-icon-btn">
        <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
      </Link>
      <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      <Link href="/book" className="m-btn" style={{ height: 44, padding: "0 18px", borderRadius: 22, fontSize: 14, boxShadow: "none" }}>
        Book
      </Link>
    </header>
  );
}
