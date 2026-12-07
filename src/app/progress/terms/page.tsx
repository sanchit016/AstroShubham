import type { Metadata } from "next";
import MobilePolicyPage from "@/components/mobile/MobilePolicyPage";
import { POLICIES } from "@/content/mobilePages";
import { mobileRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: `${POLICIES.terms.title}`,
  alternates: { canonical: "/terms" },
  robots: mobileRobots,
};

export default function MobilePolicyRoute() {
  return <MobilePolicyPage c={POLICIES.terms} />;
}
