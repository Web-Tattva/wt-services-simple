import type { ReactNode } from "react";

import { Button, Container, Heading, Icon, SmartLink } from "@/components/primitives";
import type { Site } from "@/lib/schema";

type HeroSectionProps = {
  hero: Site["pages"]["home"]["hero"];
  phone: string;
  telHref: string;
  externalLabel: string;
  /** Usually <EstimateCalculator compact />: the "signature moment" above the fold. */
  aside?: ReactNode;
};

/**
 * Fast, plain home hero: headline, a big tap-to-call phone number, two CTAs and
 * (optionally) the instant estimate calculator. No image and no animation, so the
 * headline text is the LCP element and paints immediately.
 */
export function HeroSection({ hero, phone, telHref, externalLabel, aside }: HeroSectionProps) {
  return (
    <section className="border-b bg-surface" aria-labelledby="hero-title">
      <Container className="grid items-start gap-8 py-8 sm:py-12 lg:grid-cols-[1fr_27rem] lg:gap-14 lg:py-16">
        <div className="flex flex-col items-start gap-4 sm:gap-5 lg:pt-6">
          {hero.eyebrow ? (
            <p className="hidden rounded-full border bg-background px-3 py-1 text-sm font-medium text-highlight sm:block">
              {hero.eyebrow}
            </p>
          ) : null}
          <Heading id="hero-title" level={1} className="text-[2rem] leading-[1.1] sm:text-5xl lg:text-[3.25rem]">
            {hero.title}
          </Heading>
          <p className="max-w-xl text-base text-muted-foreground sm:text-xl">{hero.subtitle}</p>

          <a
            href={telHref}
            className="group flex items-center gap-3 rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-105">
              <Icon name="phone-call" className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm text-muted-foreground">{hero.phoneLabel}</span>
              <span className="font-heading text-2xl font-extrabold tracking-tight transition-colors group-hover:text-primary sm:text-3xl">
                {phone}
              </span>
            </span>
          </a>

          <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <SmartLink href={hero.primaryCta.href} externalLabel={externalLabel} prefetch={false}>
                {hero.primaryCta.label}
              </SmartLink>
            </Button>
            {hero.secondaryCta ? (
              <Button asChild size="lg" variant="outline" className="h-12 bg-background px-6 text-base">
                <SmartLink href={hero.secondaryCta.href} externalLabel={externalLabel} prefetch={false}>
                  {hero.secondaryCta.label}
                </SmartLink>
              </Button>
            ) : null}
          </div>

          {hero.highlights.length > 0 ? (
            <ul className="hidden flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground sm:flex">
              {hero.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Icon name="circle-check" className="size-4 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {aside ? <div>{aside}</div> : null}
      </Container>
    </section>
  );
}
