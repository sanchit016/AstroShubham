import type { Metadata } from "next";
import MobileReviewsPage from "@/components/mobile/MobileReviewsPage";

export const metadata: Metadata = {
  title: "Client reviews | AstroShubham",
  alternates: { canonical: "/reviews" },
  robots: { index: false, follow: true },
};

export default function MobileReviewsRoute() {
  return <MobileReviewsPage />;
}
