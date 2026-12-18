import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Card, Grid, Icon } from "@/components/primitives";
import type { Service } from "@/lib/schema";

type ServicesGridProps = {
  services: Service[];
  learnMoreLabel: string;
  headingLevel?: 2 | 3;
  /** Link target per service. Default: /services/<slug>. Area pages link to /services/<slug>/<area>. */
  hrefFor?: (slug: string) => string;
};

export function ServicesGrid({ services, learnMoreLabel, headingLevel = 3, hrefFor = (slug) => `/services/${slug}` }: ServicesGridProps) {
  const Title = `h${headingLevel}` as const;
  return (
    <Grid cols={3}>
      {services.map((service) => (
        <Reveal key={service.slug} className="h-full">
          <Card className="group relative h-full gap-4 p-6 transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
            <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-primary">
              <Icon name={service.icon} className="size-6" />
            </span>
            <Title className="font-heading text-lg font-semibold">
              <Link
                href={hrefFor(service.slug)}
                className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"
              >
                {service.title}
              </Link>
            </Title>
            <p className="text-muted-foreground">{service.summary}</p>
            <div className="mt-auto flex items-center justify-between gap-4 pt-2 text-sm">
              {service.price ? <span className="font-semibold">{service.price}</span> : <span />}
              <span className="inline-flex items-center gap-1 font-medium text-primary" aria-hidden="true">
                {learnMoreLabel}
                <Icon name="arrow-right" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Card>
        </Reveal>
      ))}
    </Grid>
  );
}
