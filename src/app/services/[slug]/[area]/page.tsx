import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/features/json-ld";
import { ContactDetails } from "@/components/sections/contact-details";
import { IntroSection } from "@/components/sections/intro-section";
import { LinkListSection } from "@/components/sections/link-list-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getAreas, getItem, getServices, getSite } from "@/lib/data";
import { EMPTY_STATIC_PARAM, serviceAreaPath } from "@/lib/routes";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { areaVars, fillAll } from "@/lib/site-utils";

/** One page per service x area, generated from data/services.json and data/areas.json. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const [services, areas] = await Promise.all([getServices(), getAreas()]);
  const params = services.flatMap((s) => areas.map((a) => ({ slug: s.slug, area: a.slug })));
  return params.length ? params : [{ slug: EMPTY_STATIC_PARAM, area: EMPTY_STATIC_PARAM }];
}

async function load(params: PageProps<"/services/[slug]/[area]">["params"]) {
  const { slug, area: areaSlug } = await params;
  const [site, service, area] = await Promise.all([getSite(), getItem("services", slug), getItem("areas", areaSlug)]);
  return { site, service, area };
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]/[area]">): Promise<Metadata> {
  const { site, service, area } = await load(params);
  if (!service || !area) return {};
  const vars = areaVars(site, area, service);
  const { seo } = site.pages.areas.serviceArea;
  return pageMetadata(site, {
    title: fillAll(seo.title, vars),
    description: fillAll(seo.description, vars),
    path: serviceAreaPath(service.slug, area.slug),
  });
}

export default async function ServiceAreaPage({ params }: PageProps<"/services/[slug]/[area]">) {
  const { site, service, area } = await load(params);
  if (!service || !area) notFound();

  const [shared, areas] = await Promise.all([sharedSections({ service, area }), getAreas()]);
  const { ui } = site;
  const copy = site.pages.areas.serviceArea;
  const vars = areaVars(site, area, service);
  const title = fillAll(copy.title, vars);
  const path = serviceAreaPath(service.slug, area.slug);
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: site.pages.services.header.title, path: "/services" },
    { name: service.title, path: `/services/${service.slug}` },
    { name: area.name, path },
  ];
  const nearby = area.nearby.map((s) => areas.find((a) => a.slug === s)).filter((a) => a !== undefined);

  return (
    <>
      <PageHeader title={title} subtitle={fillAll(copy.subtitle, vars)} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={copy.sections}
        sections={{
          ...shared,
          serviceAreaIntro: (ctx) => (
            <IntroSection
              {...ctx}
              paragraphs={[...fillAll(copy.intro, vars), ...service.description]}
              facts={[
                { icon: "indian-rupee", label: site.pages.services.detail.priceTitle, value: service.price ?? "—" },
                { icon: "timer", label: ui.areas.responseTime, value: area.responseTime },
                { icon: "map-pin", label: ui.areas.pincode, value: `${area.name} ${area.pincode}` },
              ]}
              aside={<ContactDetails site={site} compact />}
            />
          ),
          nearbyAreas: (ctx) => (
            <LinkListSection
              {...ctx}
              copy={{ title: fillAll(copy.nearbyTitle, vars) }}
              columns={3}
              links={nearby.map((a) => ({
                href: serviceAreaPath(service.slug, a.slug),
                title: fillAll(copy.title, areaVars(site, a, service)),
                meta: `${ui.areas.responseTime}: ${a.responseTime}`,
              }))}
            />
          ),
        }}
      />
      <JsonLd data={[serviceJsonLd(site, service, { path, area: area.name, name: title }), breadcrumbJsonLd(site, crumbs)]} />
    </>
  );
}
