/**
 * Static (non-dynamic) routes of the site. Used by the sitemap and by `pnpm validate`
 * to check that nav/footer links point at real pages.
 * When a niche adds a page (e.g. src/app/menu/page.tsx), add "/menu" here.
 */
export const STATIC_ROUTES = [
  "/",
  "/services",
  "/areas",
  "/projects",
  "/reviews",
  "/about",
  "/faq",
  "/quote",
  "/contact",
] as const;

/** Generated pages: one per area, and one per service x area. */
export const areaPath = (area: string) => `/areas/${area}`;
export const serviceAreaPath = (service: string, area: string) => `/services/${service}/${area}`;

/**
 * Static export refuses a dynamic route whose generateStaticParams() returns [].
 * When a list is empty (e.g. a site with no services) we emit this one placeholder
 * slug instead; the page calls notFound() for it and scripts/postbuild.ts deletes
 * the generated folder, so nothing is published.
 */
export const EMPTY_STATIC_PARAM = "__empty";

export function slugParams(slugs: string[]): { slug: string }[] {
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: EMPTY_STATIC_PARAM }];
}
