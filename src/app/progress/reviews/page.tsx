import type { Metadata } from "next";
import MobileReviewsPage from "@/components/mobile/MobileReviewsPage";
import { mobileRobots } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Client Reviews",
  description: "Verified reviews from clients who had an online Vedic & Lal Kitab consultation with Shubham Chhabra on Google Meet.",
  alternates: { canonical: "/reviews" },
  robots: mobileRobots,
};

export default function MobileReviewsRoute() {
  return <MobileReviewsPage />;
}
