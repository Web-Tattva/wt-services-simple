import type { ReactNode } from "react";

import { Heading, Icon, Section } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type EstimateSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  /** <EstimateCalculator />, rendered by the page so it can preselect a service. */
  calculator: ReactNode;
  /** Short reassurance points beside the calculator. */
  points?: string[];
};

export function EstimateSection({ copy, calculator, points = [], tone, id }: EstimateSectionProps) {
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_28rem] lg:gap-16">
        <div className="flex flex-col gap-4 lg:pt-6">
          {copy.eyebrow ? <p className="text-sm font-semibold tracking-wider text-highlight uppercase">{copy.eyebrow}</p> : null}
          <Heading id={id}>{copy.title}</Heading>
          {copy.subtitle ? <p className="text-lg text-muted-foreground">{copy.subtitle}</p> : null}
          {points.length ? (
            <ul className="mt-2 grid gap-3">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Icon name="circle-check" className="size-5 text-success" />
                  {p}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {calculator}
      </div>
    </Section>
  );
}
