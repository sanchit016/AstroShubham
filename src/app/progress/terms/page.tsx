import type { Metadata } from "next";
import MobilePolicyPage from "@/components/mobile/MobilePolicyPage";
import { POLICIES } from "@/content/mobilePages";

export const metadata: Metadata = {
  title: `${POLICIES.terms.title} | AstroShubham`,
  alternates: { canonical: "/terms" },
  robots: { index: false, follow: true },
};

export default function MobilePolicyRoute() {
  return <MobilePolicyPage c={POLICIES.terms} />;
}
