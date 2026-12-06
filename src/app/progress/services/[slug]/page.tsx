import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MobileServicePage from "@/components/mobile/MobileServicePage";
import { SERVICES, type ServiceContent } from "@/content/mobilePages";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return Object.keys(SERVICES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = SERVICES[slug as ServiceContent["slug"]];
  if (!c) return {};
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: { canonical: `/services/${slug}` },
    robots: { index: false, follow: true },
  };
}

export default async function MobileServiceRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = SERVICES[slug as ServiceContent["slug"]];
  if (!c) notFound();
  return <MobileServicePage c={c} />;
}
