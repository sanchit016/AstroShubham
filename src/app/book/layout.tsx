import type { Metadata } from "next";
import MobileShell from "@/components/mobile/MobileShell";

export const metadata: Metadata = {
  title: "Book a consultation",
  description: "Choose a time in your own time zone and book a private video consultation with Shubham Chhabra.",
  alternates: { canonical: "/book" },
  robots: { index: false, follow: true },
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return <MobileShell askLocation>{children}</MobileShell>;
}
