import type { MetadataRoute } from "next";

import { getAreas, getLegalPages, getServices, getSite } from "@/lib/data";
import { areaPath, serviceAreaPath, STATIC_ROUTES } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site-utils";

// Required for output: "export" (metadata routes must be static).
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, services, areas, legalPages] = await Promise.all([getSite(), getServices(), getAreas(), getLegalPages()]);
  if (site.seo.noindex) return [];

  const lastModified = new Date();
  return [
    ...STATIC_ROUTES.map((path) => ({
      url: absoluteUrl(site, path),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.8,
    })),
    ...services.map((service) => ({
      url: absoluteUrl(site, `/services/${service.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...areas.map((area) => ({
      url: absoluteUrl(site, areaPath(area.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...services.flatMap((service) =>
      areas.map((area) => ({
        url: absoluteUrl(site, serviceAreaPath(service.slug, area.slug)),
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ),
    ...legalPages.map((page) => ({
      url: absoluteUrl(site, `/legal/${page.slug}`),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
