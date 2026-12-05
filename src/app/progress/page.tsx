import type { Metadata } from "next";
import MobileHome from "@/components/mobile/MobileHome";

// The new mobile home page. While in preview it lives at /progress (not indexed);
// with NEXT_PUBLIC_MOBILE_HOME_AT_ROOT=1 phones get it at "/" instead (see src/proxy.ts).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

export default function MobileHomePage() {
  return <MobileHome />;
}
