import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { ServiceAreasSection } from "@/components/sections/service-areas-section";
import { getAreas, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { directionsHref, mapEmbedSrc } from "@/lib/site-utils";

const PATH = "/areas";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.areas;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function AreasPage() {
  const [site, areas, shared] = await Promise.all([getSite(), getAreas(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.areas;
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
          areaIndex: (ctx) => (
            <ServiceAreasSection
              {...ctx}
              copy={site.blocks.serviceAreas}
              areas={areas}
              office={site.contact.geo}
              labels={ui.areas}
              embed={{
                src: mapEmbedSrc(site),
                title: ui.map.iframeTitle,
                loadLabel: ui.map.load,
                note: ui.map.note,
                directionsHref: directionsHref(site),
                directionsLabel: ui.getDirections,
                externalLabel: ui.externalLinkSuffix,
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
