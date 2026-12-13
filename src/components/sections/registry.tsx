/**
 * Section registry: lets site.json reorder sections per page.
 *
 * Every page lists its sections, in order, in site.json `pages.<page>.sections`
 * (allowed keys are validated in src/lib/schema.ts: SHARED_SECTION_KEYS + PAGE_SECTION_KEYS).
 * A page builds a map of key -> render function and hands it to <SectionList>:
 *
 *   const shared = await sharedSections({ service });
 *   <SectionList order={page.sections} sections={{ ...shared, detail: (ctx) => <ServiceDetail {...ctx} ... /> }} />
 *
 * SectionList alternates the background tone (white / surface) by position, so any order
 * looks right. Sections with no data render nothing.
 */
import { Fragment, type ReactNode } from "react";

import { EstimateCalculator } from "@/components/features/estimate-calculator";
import {
  getAreas,
  getFaqs,
  getFeaturedServices,
  getProcessSteps,
  getProjects,
  getRates,
  getServices,
  getSite,
  getStats,
  getTeam,
  getTestimonials,
  getTrustBadges,
} from "@/lib/data";
import { areaPath, serviceAreaPath } from "@/lib/routes";
import type { Area, Rates, Service, SharedSectionKey, Site } from "@/lib/schema";

import { BeforeAfterSection } from "./before-after-section";
import { CtaSection } from "./cta-section";
import { EstimateSection } from "./estimate-section";
import { FaqSection } from "./faq-section";
import { ProcessSteps } from "./process-steps";
import { ReviewsSection } from "./reviews-section";
import { ServiceAreasSection } from "./service-areas-section";
import { ServicesSection } from "./services-section";
import { StatsSection } from "./stats-section";
import { TeamSection } from "./team-section";
import { TrustBadges } from "./trust-badges";
import type { SectionTone } from "./types";

export type SectionContext = { tone: SectionTone; id: string };
export type SectionRender = (ctx: SectionContext) => ReactNode;

/** Renders sections in the order given by site.json. */
export function SectionList<K extends string>({ order, sections }: { order: readonly K[]; sections: Record<K, SectionRender> }) {
  return (
    <>
      {order.map((key, i) => (
        <Fragment key={key}>{sections[key]({ tone: i % 2 === 1 ? "surface" : "default", id: `section-${key}` })}</Fragment>
      ))}
    </>
  );
}

/** Calculator element for any page (hero, estimate section). */
export function estimateCalculator(
  site: Site,
  rates: Rates,
  services: Service[],
  options: { initialService?: string; compact?: boolean; className?: string } = {},
) {
  const withRates = services.filter((s) => rates.services.some((r) => r.service === s.slug));
  return (
    <EstimateCalculator
      rates={rates}
      services={withRates.map((s) => ({ slug: s.slug, title: s.title }))}
      copy={site.ui.estimate}
      title={site.blocks.estimate.eyebrow ?? site.blocks.estimate.title}
      {...options}
    />
  );
}

/** Lookup maps used by project cards and reviews. */
export function nameMaps(services: Service[], areas: Area[]) {
  return {
    serviceNames: Object.fromEntries(services.map((s) => [s.slug, s.title])),
    areaNames: Object.fromEntries(areas.map((a) => [a.slug, a.name])),
  };
}

type SharedOptions = {
  /** Service page context: filters reviews/projects/FAQs, preselects the calculator, area links go to service x area pages. */
  service?: Service;
  /** Area page context: filters reviews/projects, service links go to service x area pages. */
  area?: Area;
  /** Show every service instead of featured ones (services index page). */
  allServices?: boolean;
};

/** Render functions for every shared section, with data loaded from src/lib/data.ts. */
export async function sharedSections(options: SharedOptions = {}): Promise<Record<SharedSectionKey, SectionRender>> {
  const { service, area, allServices } = options;
  const [site, services, featured, areas, rates, badges, steps, stats, team, allReviews, allProjects, allFaqs] =
    await Promise.all([
      getSite(),
      getServices(),
      getFeaturedServices(),
      getAreas(),
      getRates(),
      getTrustBadges(),
      getProcessSteps(),
      getStats(),
      getTeam(),
      getTestimonials(),
      getProjects(),
      getFaqs(),
    ]);
  const { ui, blocks } = site;
  const names = nameMaps(services, areas);

  // Context filters fall back to the full list, so a section is never empty just because
  // nothing is tagged for this service or area yet.
  const pick = <T,>(all: T[], filtered: T[]) => (filtered.length ? filtered : all);
  const reviews = pick(
    allReviews,
    allReviews.filter((r) => (!service || r.service === service.slug) && (!area || r.area === area.slug)),
  );
  const projects = service || area
    ? pick(allProjects.filter((p) => p.featured), allProjects.filter((p) => (!service || p.service === service.slug) && (!area || p.area === area.slug)))
    : allProjects.filter((p) => p.featured);
  const faqs = service ? pick(allFaqs, allFaqs.filter((f) => f.services?.includes(service.slug))) : allFaqs;

  const sliderLabels = { ...ui.slider, ...ui.projects, sample: ui.sampleBadge };
  const shownServices = area || allServices ? services : featured.length ? featured : services;

  return {
    trustBadges: (ctx) => <TrustBadges {...ctx} copy={blocks.trustBadges} badges={badges} />,
    services: (ctx) => (
      <ServicesSection
        {...ctx}
        copy={blocks.services}
        services={shownServices.filter((s) => s.slug !== service?.slug)}
        learnMoreLabel={ui.learnMore}
        hrefFor={area ? (slug) => serviceAreaPath(slug, area.slug) : undefined}
        viewAll={shownServices.length < services.length ? { label: ui.viewAll, href: "/services" } : undefined}
      />
    ),
    process: (ctx) => <ProcessSteps {...ctx} copy={blocks.process} steps={steps} />,
    estimate: (ctx) => (
      <EstimateSection
        {...ctx}
        copy={blocks.estimate}
        points={badges.slice(0, 3).map((b) => b.title)}
        calculator={estimateCalculator(site, rates, services, { initialService: service?.slug })}
      />
    ),
    beforeAfter: (ctx) => (
      <BeforeAfterSection
        {...ctx}
        copy={blocks.beforeAfter}
        projects={projects.slice(0, 4)}
        labels={sliderLabels}
        lite={site.features.lite}
        {...names}
        viewAll={{ label: ui.viewAll, href: "/projects" }}
      />
    ),
    stats: (ctx) => <StatsSection {...ctx} copy={blocks.stats} stats={stats} />,
    reviews: (ctx) => (
      <ReviewsSection
        {...ctx}
        copy={blocks.reviews}
        reviews={reviews}
        limit={service || area ? 3 : 6}
        sampleLabel={ui.sampleBadge}
        serviceNames={names.serviceNames}
        viewAll={{ label: ui.viewAll, href: "/reviews" }}
      />
    ),
    serviceAreas: (ctx) => (
      <ServiceAreasSection
        {...ctx}
        copy={blocks.serviceAreas}
        areas={areas}
        office={site.contact.geo}
        labels={ui.areas}
        activeSlug={area?.slug}
        hrefFor={service ? (slug) => serviceAreaPath(service.slug, slug) : areaPath}
      />
    ),
    faq: (ctx) => <FaqSection {...ctx} copy={blocks.faq} faqs={faqs} limit={5} viewAll={{ label: ui.viewAll, href: "/faq" }} />,
    team: (ctx) => <TeamSection {...ctx} copy={blocks.team} team={team} sampleLabel={ui.sampleBadge} />,
    cta: (ctx) => <CtaSection {...ctx} copy={blocks.cta} externalLabel={ui.externalLinkSuffix} />,
  };
}
