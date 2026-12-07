import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MobileServicePage from "@/components/mobile/MobileServicePage";
import { SERVICES, type ServiceContent } from "@/content/mobilePages";
import { JsonLd, mobileRobots, serviceJsonLd, SERVICE_SEO } from "@/lib/seo";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return Object.keys(SERVICES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = SERVICES[slug as ServiceContent["slug"]];
  if (!c) return {};
  return {
    title: SERVICE_SEO[c.slug].title,
    description: SERVICE_SEO[c.slug].description,
    alternates: { canonical: `/services/${slug}` },
    robots: mobileRobots,
  };
}

export default async function MobileServiceRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = SERVICES[slug as ServiceContent["slug"]];
  if (!c) notFound();
  return (
    <>
      <JsonLd data={serviceJsonLd({ slug, name: SERVICE_SEO[c.slug].name, description: SERVICE_SEO[c.slug].description, pkg: c.pkg, faqs: c.faqs })} />
      <MobileServicePage c={c} />
    </>
  );
}
