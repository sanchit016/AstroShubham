import type { Metadata } from "next";
import MobilePolicyPage from "@/components/mobile/MobilePolicyPage";
import { POLICIES } from "@/content/mobilePages";
import { mobileRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: `${POLICIES.privacy.title}`,
  alternates: { canonical: "/privacy" },
  robots: mobileRobots,
};

export default function MobilePolicyRoute() {
  return <MobilePolicyPage c={POLICIES.privacy} />;
}
