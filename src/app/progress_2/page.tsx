import type { Metadata } from "next";
import MobileHomeDark from "@/components/mobile/MobileHomeDark";

// Preview of the minimal black glass home page design (not indexed).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

export default function MobileDarkHomePage() {
  return <MobileHomeDark />;
}
