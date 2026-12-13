import { Badge, Button, Heading, Icon, Image, Section, SmartLink } from "@/components/primitives";
import type { Service, Site } from "@/lib/schema";

import { ContactDetails } from "./contact-details";
import type { SectionBaseProps } from "./types";

type ServiceDetailProps = SectionBaseProps & {
  service: Service;
  copy: Site["pages"]["services"]["detail"];
  site: Site;
};

/** Service page body: description, what is included, starting price and a booking sidebar. */
export function ServiceDetail({ service, copy, site, tone, id }: ServiceDetailProps) {
  const { ui } = site;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <article className="flex flex-col gap-6">
          {service.image ? (
            <Image image={service.image} sizes="(min-width: 1024px) 60vw, 100vw" className="h-auto w-full rounded-2xl border" />
          ) : null}
          {service.description.map((p) => (
            <p key={p} className="text-lg text-muted-foreground">
              {p}
            </p>
          ))}
          {service.features.length > 0 ? (
            <div>
              <Heading id={id} level={2} size="md" className="mb-4">
                {copy.featuresTitle}
              </Heading>
              <ul className="grid gap-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Icon name="circle-check" className="mt-0.5 size-5 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <Button asChild variant="ghost" className="self-start">
            <SmartLink href="/services">
              <Icon name="arrow-right" className="size-4 rotate-180" />
              {ui.backToServices}
            </SmartLink>
          </Button>
        </article>

        <aside className="flex h-fit flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-[calc(var(--wt-header)+1.5rem)]">
          {service.price ? (
            <div>
              <p className="text-sm text-muted-foreground">{copy.priceTitle}</p>
              <Badge variant="secondary" className="mt-1 px-3 py-1 text-lg font-bold">
                {service.price}
              </Badge>
              <p className="mt-2 text-xs text-muted-foreground">{copy.priceNote}</p>
            </div>
          ) : null}
          <div>
            <Heading level={2} size="md">
              {copy.ctaTitle}
            </Heading>
            {copy.ctaSubtitle ? <p className="mt-2 text-muted-foreground">{copy.ctaSubtitle}</p> : null}
          </div>
          <ContactDetails site={site} compact />
        </aside>
      </div>
    </Section>
  );
}
