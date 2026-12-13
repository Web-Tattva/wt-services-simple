import type { Metadata } from "next";

import { HeroSection } from "@/components/sections/hero-section";
import { estimateCalculator, SectionList, sharedSections } from "@/components/sections/registry";
import { getRates, getServices, getSite } from "@/lib/data";
import { pageMetadata } from "@/lib/seo/metadata";
import { telHref } from "@/lib/site-utils";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.home;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: "/" });
}

export default async function HomePage() {
  const [site, services, rates, shared] = await Promise.all([getSite(), getServices(), getRates(), sharedSections()]);
  const page = site.pages.home;

  return (
    <SectionList
      order={page.sections}
      sections={{
        ...shared,
        hero: () => (
          <HeroSection
            hero={page.hero}
            phone={site.contact.phone}
            telHref={telHref(site.contact.phone)}
            externalLabel={site.ui.externalLinkSuffix}
            aside={page.hero.showEstimate ? estimateCalculator(site, rates, services, { compact: true }) : undefined}
          />
        ),
      }}
    />
  );
}
