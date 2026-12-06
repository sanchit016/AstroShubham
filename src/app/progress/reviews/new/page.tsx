import type { Metadata } from "next";
import MobileReviewForm from "@/components/mobile/MobileReviewForm";

export const metadata: Metadata = {
  title: "Leave a review | AstroShubham",
  robots: { index: false, follow: false },
};

export default function MobileReviewFormRoute() {
  return <MobileReviewForm />;
}
