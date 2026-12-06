import type { Metadata } from "next";
import MobilePolicyPage from "@/components/mobile/MobilePolicyPage";
import { POLICIES } from "@/content/mobilePages";

export const metadata: Metadata = {
  title: `${POLICIES.privacy.title} | AstroShubham`,
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default function MobilePolicyRoute() {
  return <MobilePolicyPage c={POLICIES.privacy} />;
}
