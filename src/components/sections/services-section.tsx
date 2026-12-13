import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy, Service } from "@/lib/schema";

import { ServicesGrid } from "./services-grid";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type ServicesSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  services: Service[];
  learnMoreLabel: string;
  viewAll?: ViewAllLink;
  hrefFor?: (slug: string) => string;
};

export function ServicesSection({ copy, services, learnMoreLabel, viewAll, hrefFor, tone, id }: ServicesSectionProps) {
  if (services.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ServicesGrid services={services} learnMoreLabel={learnMoreLabel} hrefFor={hrefFor} />
      <ViewAll link={viewAll} />
    </Section>
  );
}
