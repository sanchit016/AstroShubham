import type { Metadata } from "next";
import MobileShell from "@/components/mobile/MobileShell";
import MobileReviewForm from "@/components/mobile/MobileReviewForm";

// Desktop visitors get the same verified review form phones use (/progress/reviews/new).
export const metadata: Metadata = {
  title: "Leave a review",
  robots: { index: false, follow: false },
};

export default function ReviewFormPage() {
  return (
    <MobileShell>
      <div style={{ maxWidth: 480, margin: "0 auto" }}>
        <MobileReviewForm />
      </div>
    </MobileShell>
  );
}
