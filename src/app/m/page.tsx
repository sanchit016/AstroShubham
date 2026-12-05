import type { Metadata } from "next";
import MobileHome from "@/components/mobile/MobileHome";

// Served to phones at "/" (see src/proxy.ts). Canonical stays "/" so search engines
// treat it as the same page as the desktop home.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function MobileHomePage() {
  return <MobileHome />;
}
