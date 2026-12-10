import type { Metadata } from "next";
import { PACKAGES } from "@/lib/pricing";

export const SITE_URL = "https://astroshubhamchhabra.com";

/**
 * True once phones get the mobile pages at the real URLs (see src/proxy.ts). Google crawls as a
 * smartphone, so from then on the mobile pages ARE the pages Google indexes and must be indexable.
 * While it's off they're only a preview under /progress and stay out of search.
 */
export const MOBILE_LIVE = process.env.NEXT_PUBLIC_MOBILE_HOME_AT_ROOT === "1";

export const mobileRobots: Metadata["robots"] = MOBILE_LIVE ? { index: true, follow: true } : { index: false, follow: true };

type Faq = { q: string; a: string };

/** Search titles (≤60 chars with " | AstroShubham") and descriptions (≤160), shared by mobile and desktop. */
export const HOME_SEO = {
  title: "Online Indian Astrologer for USA & Canada | AstroShubham",
  description:
    "30-year legacy in Vedic & Lal Kitab astrology. Private Google Meet sessions with Shubham Chhabra: kundli & marriage matching, career, in your time zone.",
};

export const SERVICE_SEO = {
  "kundli-matching": {
    name: "Online Kundli Matching & Marriage Matching (Gun Milan)",
    title: "Kundli Matching & Marriage Matching Online for NRIs",
    description:
      "Kundli matching (marriage matching / Gun Milan) on Google Meet: 36 gunas, Manglik check and simple Lal Kitab remedies. For couples in the USA, Canada & India.",
  },
  "lal-kitab-remedies": {
    name: "Lal Kitab Remedies Consultation",
    title: "Lal Kitab Remedies Consultation Online",
    description:
      "Practical Lal Kitab remedies from astrologer Shubham Chhabra: simple, low-cost steps, no expensive gemstones. A 45-minute Google Meet session in your time zone.",
  },
  "career-astrology": {
    name: "Career Astrology Consultation",
    title: "Career & Job Astrology Consultation Online",
    description:
      "Career, job change, visa and business timing from your birth chart. A 45-minute Google Meet session with Shubham Chhabra, booked in your own time zone.",
  },
} as const;
export type ServiceSlug = keyof typeof SERVICE_SEO;

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Breadcrumb + Service + FAQ structured data for a service page (same on mobile and desktop). */
export function serviceJsonLd(opts: { slug: string; name: string; description: string; pkg: "general" | "marriage"; faqs: Faq[] }) {
  const pageUrl = `${SITE_URL}/services/${opts.slug}`;
  const pkg = PACKAGES.find((p) => p.id === opts.pkg)!;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: opts.name, item: pageUrl },
        ],
      },
      {
        "@type": "Service",
        name: opts.name,
        url: pageUrl,
        serviceType: "Vedic & Lal Kitab Astrology Consultation",
        provider: { "@id": `${SITE_URL}/#astrologer` },
        areaServed: ["United States", "Canada", "India", "United Kingdom", "Australia", "United Arab Emirates"].map((name) => ({ "@type": "Country", name })),
        description: opts.description,
        offers: {
          "@type": "Offer",
          price: String(pkg.prices.USD),
          priceCurrency: "USD",
          url: `${SITE_URL}/book`,
          availability: "https://schema.org/InStock",
        },
      },
      faqJsonLd(opts.faqs),
    ],
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
