import { CONTACT_EMAIL } from "./contact";

// Copy used on the mobile home page.

export const TOPICS = [
  { title: "Marriage & kundli matching", pkg: "marriage", topic: "Marriage & kundli matching", icon: "rings" },
  { title: "Career & business", pkg: "general", topic: "Career & business", icon: "trend" },
  { title: "Health & peace of mind", pkg: "general", topic: "Health & peace of mind", icon: "heart" },
  { title: "Family & children", pkg: "general", topic: "Family & children", icon: "home" },
] as const;

export const FAQS = [
  {
    q: "Is an online consultation as accurate as meeting in person?",
    a: "Yes. A reading depends on your birth date, time and place, not on being in the same room. On Google Meet, Shubham shares your chart on screen and you can ask follow-up questions just as you would in person.",
  },
  {
    q: "Do you do kundli matching for NRI couples in the USA, Canada and the UK?",
    a: "Yes. Kundli matching (Gun Milan) is one of the most booked sessions. Both partners' charts are compared in a 60-minute call, including the Manglik check and whether any dosha is cancelled, and families can join the call.",
  },
  {
    q: "What times can I book?",
    a: "Sessions run Monday to Saturday. The booking page shows every open slot in your own time zone, so there's no converting from Indian time.",
  },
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
