import { Suspense } from "react";
import MobileBooking from "@/components/mobile/booking/MobileBooking";

export default function BookPage() {
  return (
    <Suspense fallback={<div className="m-root m-dusk" />}>
      <MobileBooking />
    </Suspense>
  );
}
