/**
 * Data access layer. THE ONLY place that knows where content comes from.
 *
 * Today every function reads local JSON (content/*.json, data/*.json) and validates it
 * with the zod schemas in ./schema.ts. Later a backend can replace the bodies of these
 * functions (fetch from an API/CMS/DB) without touching any page or component,
 * as long as the return types stay the same.
 *
 * Rules:
 * - Pages and components never import JSON directly. They call these functions.
 * - Every getter is async, even though JSON is synchronous today.
 * - Server-only. Never import this file from a client component: it would bundle the
 *   content JSON into browser JS. Form submission lives in ./forms.ts (client-safe).
 */
import { z } from "zod";

import {
  areasSchema,
  faqsSchema,
  legalSchema,
  processSchema,
  projectsSchema,
  ratesSchema,
  trustBadgesSchema,
  servicesSchema,
  siteSchema,
  statsSchema,
  teamSchema,
  testimonialsSchema,
  type Area,
  type Faq,
  type LegalKey,
  type LegalPage,
  type ProcessStep,
  type Project,
  type Rates,
  type Service,
  type Site,
  type Stat,
  type TeamMember,
  type Testimonial,
  type TrustBadge,
  type UiStrings,
} from "./schema";
import { fillTemplate } from "./template";

/* -------------------------------------------------------------------------- */
/* Loading + validation                                                       */
/* -------------------------------------------------------------------------- */

function parse<T extends z.ZodType>(file: string, schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid content in ${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** Load + validate once per process. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | undefined;
  return () => {
    cached ??= load().catch((error: unknown) => {
      cached = undefined; // do not cache failures
      throw error;
    });
    return cached;
  };
}

const loadSite = once(async () =>
  parse("content/site.json", siteSchema, (await import("@content/site.json")).default),
);
const loadLegal = once(async () =>
  parse("content/legal.json", legalSchema, (await import("@content/legal.json")).default),
);
const loadServices = once(async () =>
  parse("data/services.json", servicesSchema, (await import("@data/services.json")).default),
);
const loadTeam = once(async () =>
  parse("data/team.json", teamSchema, (await import("@data/team.json")).default),
);
const loadTestimonials = once(async () =>
  parse(
    "data/testimonials.json",
    testimonialsSchema,
    (await import("@data/testimonials.json")).default,
  ),
);
const loadFaqs = once(async () =>
  parse("data/faqs.json", faqsSchema, (await import("@data/faqs.json")).default),
);
const loadAreas = once(async () =>
  parse("data/areas.json", areasSchema, (await import("@data/areas.json")).default),
);
const loadProjects = once(async () =>
  parse("data/projects.json", projectsSchema, (await import("@data/projects.json")).default),
);
const loadTrustBadges = once(async () =>
  parse("data/trust-badges.json", trustBadgesSchema, (await import("@data/trust-badges.json")).default),
);
const loadProcess = once(async () =>
  parse("data/process.json", processSchema, (await import("@data/process.json")).default),
);
const loadRates = once(async () =>
  parse("data/rates.json", ratesSchema, (await import("@data/rates.json")).default),
);
const loadStats = once(async () =>
  parse("data/stats.json", statsSchema, (await import("@data/stats.json")).default),
);

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

export async function getSite(): Promise<Site> {
  return loadSite();
}

export async function getUi(): Promise<UiStrings> {
  return (await loadSite()).ui;
}

export async function getPage<K extends keyof Site["pages"]>(key: K): Promise<Site["pages"][K]> {
  return (await loadSite()).pages[key];
}

/** Values available to {{placeholders}} in legal.json and {name}/{year} in site.json strings. */
export async function getTemplateVars(): Promise<Record<string, string>> {
  const site = await loadSite();
  const a = site.contact.address;
  const address = [a.street, a.locality, `${a.city} ${a.postalCode}`, a.region, a.country]
    .filter(Boolean)
    .join(", ");
  return {
    url: site.url,
    year: String(new Date().getFullYear()),
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address,
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": site.compliance.grievanceOfficer?.name ?? site.business.legalName,
    "grievance.email": site.compliance.grievanceOfficer?.email ?? site.contact.email,
  };
}

/* -------------------------------------------------------------------------- */
/* Collections                                                                */
/* -------------------------------------------------------------------------- */

export async function getServices(): Promise<Service[]> {
  return loadServices();
}

export async function getFeaturedServices(): Promise<Service[]> {
  return (await loadServices()).filter((s) => s.featured);
}

export async function getService(slug: string): Promise<Service | undefined> {
  return (await loadServices()).find((s) => s.slug === slug);
}

export async function getTeam(): Promise<TeamMember[]> {
  return loadTeam();
}

/** Reviews, optionally only those tagged with a service and/or area slug. */
export async function getTestimonials(filter: { service?: string; area?: string } = {}): Promise<Testimonial[]> {
  return (await loadTestimonials()).filter(
    (t) => (!filter.service || t.service === filter.service) && (!filter.area || t.area === filter.area),
  );
}

/** All FAQs, or (with a service slug) the ones tagged for that service. */
export async function getFaqs(service?: string): Promise<Faq[]> {
  const faqs = await loadFaqs();
  return service ? faqs.filter((f) => f.services?.includes(service)) : faqs;
}

export async function getAreas(): Promise<Area[]> {
  return loadAreas();
}

export async function getArea(slug: string): Promise<Area | undefined> {
  return (await loadAreas()).find((a) => a.slug === slug);
}

/** Projects (before/after). Filter by service/area slug, or featured only. */
export async function getProjects(
  filter: { service?: string; area?: string; featured?: boolean } = {},
): Promise<Project[]> {
  return (await loadProjects()).filter(
    (p) =>
      (!filter.service || p.service === filter.service) &&
      (!filter.area || p.area === filter.area) &&
      (!filter.featured || p.featured),
  );
}

export async function getTrustBadges(): Promise<TrustBadge[]> {
  return loadTrustBadges();
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  return loadProcess();
}

/** Rate card that drives the estimate calculator (data/rates.json). */
export async function getRates(): Promise<Rates> {
  return loadRates();
}

export async function getStats(): Promise<Stat[]> {
  return loadStats();
}

/** Collections whose items have a slug and can be fetched one by one. */
type SluggedCollections = {
  services: Service;
  areas: Area;
};

const itemResolvers: {
  [C in keyof SluggedCollections]: (slug: string) => Promise<SluggedCollections[C] | undefined>;
} = {
  services: getService,
  areas: getArea,
};

/** Generic single-item lookup by slug. Returns undefined when not found. */
export async function getItem<C extends keyof SluggedCollections>(
  collection: C,
  slug: string,
): Promise<SluggedCollections[C] | undefined> {
  const resolve: (slug: string) => Promise<SluggedCollections[C] | undefined> = itemResolvers[collection];
  return resolve(slug);
}

/* -------------------------------------------------------------------------- */
/* Legal pages                                                                */
/* -------------------------------------------------------------------------- */

function fillLegalPage(page: LegalPage, vars: Record<string, string>): LegalPage {
  const fill = (s: string) => fillTemplate(s, vars, `content/legal.json (${page.key})`);
  return {
    ...page,
    title: fill(page.title),
    description: fill(page.description),
    intro: page.intro.map(fill),
    sections: page.sections.map((section) => ({
      heading: fill(section.heading),
      paragraphs: section.paragraphs.map(fill),
      list: section.list.map(fill),
    })),
  };
}

/** Legal pages enabled in site.json compliance.legalPages, with placeholders filled in. */
export async function getLegalPages(): Promise<LegalPage[]> {
  const [site, legal, vars] = await Promise.all([loadSite(), loadLegal(), getTemplateVars()]);
  const enabled = site.compliance.legalPages;
  return legal.pages
    .filter((page) => enabled[page.key as LegalKey])
    .map((page) => fillLegalPage(page, vars));
}

export async function getLegalPage(slug: string): Promise<LegalPage | undefined> {
  return (await getLegalPages()).find((p) => p.slug === slug);
}
