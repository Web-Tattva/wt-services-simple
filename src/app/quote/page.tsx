import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { QuoteSection } from "@/components/sections/quote-section";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getAreas, getLegalPages, getRates, getServices, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/quote";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.quote;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function QuotePage() {
  const [site, services, areas, rates, legalPages, shared] = await Promise.all([
    getSite(),
    getServices(),
    getAreas(),
    getRates(),
    getLegalPages(),
    sharedSections(),
  ]);
  const { ui } = site;
  const page = site.pages.quote;
  const privacy = legalPages.find((p) => p.key === "privacy");
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          quoteForm: (ctx) => (
            <QuoteSection
              {...ctx}
              form={{
                rates,
                services: services
                  .filter((s) => rates.services.some((r) => r.service === s.slug))
                  .map((s) => ({ value: s.slug, label: s.title })),
                areas: areas.map((a) => ({ value: a.slug, label: a.name })),
                copy: { form: ui.form, quote: ui.quote, estimate: ui.estimate },
                aside: { title: page.asideTitle, note: page.asideNote },
                privacy: { label: ui.cookie.policyLink, href: privacy ? `/legal/${privacy.slug}` : null },
                endpoint: site.forms.endpoint,
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
