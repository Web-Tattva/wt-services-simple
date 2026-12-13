import type { ReactNode } from "react";

import { Heading, Icon, Section, type IconName } from "@/components/primitives";

import type { SectionBaseProps } from "./types";

type Fact = { icon: IconName; label: string; value: string };

type IntroSectionProps = SectionBaseProps & {
  /** Optional visible heading; if omitted the paragraphs follow the page h1 directly. */
  title?: string;
  paragraphs: string[];
  facts?: Fact[];
  /** Extra content in the side column (e.g. contact buttons). */
  aside?: ReactNode;
};

/** Intro text with a facts panel. Used by generated area and service x area pages. */
export function IntroSection({ title, paragraphs, facts = [], aside, tone, id }: IntroSectionProps) {
  return (
    <Section tone={tone} aria-labelledby={title ? id : undefined}>
      <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="flex flex-col gap-4">
          {title ? <Heading id={id}>{title}</Heading> : null}
          {paragraphs.map((p) => (
            <p key={p} className="text-lg text-muted-foreground">
              {p}
            </p>
          ))}
        </div>
        <aside className="flex h-fit flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm">
          {facts.length ? (
            <dl className="grid gap-4">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon name={fact.icon} className="size-5 text-primary" />
                    {fact.label}
                  </dt>
                  <dd className="pl-7 font-medium">{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {aside}
        </aside>
      </div>
    </Section>
  );
}
