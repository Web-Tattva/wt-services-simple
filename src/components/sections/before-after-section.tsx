import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import { ProjectGrid } from "./project-grid";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type BeforeAfterSectionProps = SectionBaseProps &
  Omit<React.ComponentProps<typeof ProjectGrid>, "headingLevel"> & {
    copy: SectionCopy;
    viewAll?: ViewAllLink;
  };

/** Featured before/after projects with sliders. */
export function BeforeAfterSection({ copy, viewAll, tone, id, ...grid }: BeforeAfterSectionProps) {
  if (grid.projects.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ProjectGrid {...grid} />
      <ViewAll link={viewAll} />
    </Section>
  );
}
