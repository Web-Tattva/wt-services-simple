import Link from "next/link";

import { Icon, Section, SectionHeading, type IconName } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

export type LinkCard = { href: string; title: string; meta?: string; icon?: IconName };

type LinkListSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  links: LinkCard[];
  columns?: 2 | 3 | 4;
};

/** Grid of link cards: service x area links, nearby areas, related pages. Good for internal linking. */
export function LinkListSection({ copy, links, columns = 4, tone, id }: LinkListSectionProps) {
  if (links.length === 0) return null;
  const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <Section tone={tone} size="sm" aria-labelledby={id}>
      <SectionHeading id={id} {...copy} align="left" className="mb-6 lg:mb-8" />
      <ul className={`grid gap-3 ${cols}`}>
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex h-full items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary"
            >
              <Icon name={link.icon ?? "map-pin"} className="size-5 text-primary" />
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{link.title}</span>
                {link.meta ? <span className="text-xs text-muted-foreground">{link.meta}</span> : null}
              </span>
              <Icon name="chevron-right" className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
