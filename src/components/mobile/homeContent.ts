import { CONTACT_EMAIL } from "./contact";

// Copy shared by the mobile home page variants (/progress and /progress_2).

export const TOPICS = [
  { title: "Marriage & kundli matching", pkg: "marriage", topic: "Marriage & kundli matching", icon: "rings" },
  { title: "Career & business", pkg: "general", topic: "Career & business", icon: "trend" },
  { title: "Health & peace of mind", pkg: "general", topic: "Health & peace of mind", icon: "heart" },
  { title: "Family & children", pkg: "general", topic: "Family & children", icon: "home" },
] as const;

export const FAQS = [
  {
    q: "Can I book for my son, daughter or parents?",
    a: "Yes. Many families abroad book for relatives in India or for a prospective match. Share their birth details when you book, and you can discuss more than one chart in your session.",
  },
  {
    q: "What if I don't know my exact birth time?",
    a: "That's fine. Tick “I don't know my exact birth time” when booking and give an approximate time if you have one. Shubham will work with what's available.",
  },
  {
    q: "How do I pay from Canada, the USA or the UK?",
    a: "International clients pay in USD or CAD with PayPal or a card. Clients in India pay in rupees with UPI, cards or net banking through Razorpay.",
  },
  {
    q: "Can I reschedule my session?",
    a: `Yes, free of charge up to 24 hours before your session. Reply to your confirmation email or write to ${CONTACT_EMAIL}.`,
  },
];

export function viewFullSite() {
  document.cookie = "astro_view=desktop; path=/; max-age=2592000; samesite=lax";
  window.location.href = "/";
}
