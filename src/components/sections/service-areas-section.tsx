import Link from "next/link";

import { MapEmbed } from "@/components/features/map-embed";
import { ServiceAreaMap } from "@/components/features/service-area-map";
import { Icon, Section, SectionHeading } from "@/components/primitives";
import type { Area, SectionCopy, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import type { SectionBaseProps } from "./types";

type ServiceAreasSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  areas: Area[];
  office: { lat: number; lng: number };
  labels: UiStrings["areas"];
  /** Link target per area. Default /areas/<slug>; service pages pass /services/<service>/<area>. */
  hrefFor?: (slug: string) => string;
  activeSlug?: string;
  /** Click-to-load Google map under the schematic map. */
  embed?: React.ComponentProps<typeof MapEmbed>;
  /** h1 is the page header; on the areas index page this section is the main list. */
  headingLevel?: 2 | 3;
};

/** Service-area list with a static schematic map (and an optional click-to-load Google map). */
export function ServiceAreasSection({
  copy,
  areas,
  office,
  labels,
  hrefFor = (slug) => `/areas/${slug}`,
  activeSlug,
  embed,
  tone,
  id,
}: ServiceAreasSectionProps) {
  if (areas.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="grid gap-4">
          <ServiceAreaMap areas={areas} office={office} title={labels.mapTitle} officeLabel={labels.youAreHere} activeSlug={activeSlug} />
          {embed ? <MapEmbed {...embed} /> : null}
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {areas.map((area) => (
            <li key={area.slug}>
              <Link
                href={hrefFor(area.slug)}
                aria-current={area.slug === activeSlug ? "page" : undefined}
                className={cn(
                  "group flex h-full flex-col gap-1 rounded-xl border bg-card p-4 transition-colors hover:border-primary",
                  area.slug === activeSlug && "border-primary",
                )}
              >
                <span className="flex items-center justify-between gap-2 font-semibold">
                  <span className="flex items-center gap-2">
                    <Icon name="map-pin" className="size-4 text-primary" />
                    {area.name}
                  </span>
                  <Icon name="chevron-right" className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="text-sm text-muted-foreground">
                  {labels.responseTime}: {area.responseTime}
                </span>
                <span className="text-xs text-muted-foreground">
                  {labels.pincode} {area.pincode}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
