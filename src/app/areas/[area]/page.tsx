import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/features/json-ld";
import { ContactDetails } from "@/components/sections/contact-details";
import { IntroSection } from "@/components/sections/intro-section";
import { LinkListSection } from "@/components/sections/link-list-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { ServicesSection } from "@/components/sections/services-section";
import { getAreas, getItem, getServices, getSite } from "@/lib/data";
import { areaPath, serviceAreaPath, slugParams } from "@/lib/routes";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { areaVars, fillAll } from "@/lib/site-utils";

export const dynamicParams = false;

export async function generateStaticParams() {
  const areas = await getAreas();
  return slugParams(areas.map((a) => a.slug)).map(({ slug }) => ({ area: slug }));
}

export async function generateMetadata({ params }: PageProps<"/areas/[area]">): Promise<Metadata> {
  const { area: slug } = await params;
  const [site, area] = await Promise.all([getSite(), getItem("areas", slug)]);
  if (!area) return {};
  const vars = areaVars(site, area);
  const { seo } = site.pages.areas.detail;
  return pageMetadata(site, { title: fillAll(seo.title, vars), description: fillAll(seo.description, vars), path: areaPath(area.slug) });
}

export default async function AreaPage({ params }: PageProps<"/areas/[area]">) {
  const { area: slug } = await params;
  const [site, area, areas, services] = await Promise.all([getSite(), getItem("areas", slug), getAreas(), getServices()]);
  if (!area) notFound();

  const shared = await sharedSections({ area });
  const { ui } = site;
  const page = site.pages.areas;
  const copy = page.detail;
  const vars = areaVars(site, area);
  const title = fillAll(copy.title, vars);
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: "/areas" },
    { name: area.name, path: areaPath(area.slug) },
  ];
  const nearby = area.nearby.map((s) => areas.find((a) => a.slug === s)).filter((a) => a !== undefined);

  return (
    <>
      <PageHeader title={title} subtitle={fillAll(copy.subtitle, vars)} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={copy.sections}
        sections={{
          ...shared,
          areaIntro: (ctx) => (
            <IntroSection
              {...ctx}
              paragraphs={fillAll(copy.intro, vars)}
              facts={[
                { icon: "timer", label: ui.areas.responseTime, value: area.responseTime },
                { icon: "map-pin", label: ui.areas.pincode, value: area.pincode },
                ...(area.landmarks.length ? [{ icon: "landmark" as const, label: ui.contactInfo.address, value: area.landmarks.join(", ") }] : []),
              ]}
              aside={<ContactDetails site={site} compact />}
            />
          ),
          areaServices: (ctx) => (
            <ServicesSection
              {...ctx}
              copy={{ title: fillAll(copy.servicesTitle, vars) }}
              services={services}
              learnMoreLabel={ui.learnMore}
              hrefFor={(s) => serviceAreaPath(s, area.slug)}
            />
          ),
          nearbyAreas: (ctx) => (
            <LinkListSection
              {...ctx}
              copy={{ title: copy.nearbyTitle }}
              columns={3}
              links={nearby.map((a) => ({
                href: areaPath(a.slug),
                title: ui.areas.viewArea.replace("{area}", a.name),
                meta: `${ui.areas.responseTime}: ${a.responseTime}`,
              }))}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
