import type { Metadata } from "next";
import MobileHome from "@/components/mobile/MobileHome";
import { FAQS } from "@/components/mobile/homeContent";
import { JsonLd, faqJsonLd, mobileRobots } from "@/lib/seo";

// The mobile home page. Phones get it at "/" when NEXT_PUBLIC_MOBILE_HOME_AT_ROOT=1 (see src/proxy.ts);
// it's then the version Google indexes, so it's indexable. Otherwise it's a preview at /progress.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  robots: mobileRobots,
};

export default function MobileHomePage() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...faqJsonLd(FAQS) }} />
      <MobileHome />
    </>
  );
}
