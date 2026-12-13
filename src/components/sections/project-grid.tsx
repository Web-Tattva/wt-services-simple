import { BeforeAfterSlider } from "@/components/features/before-after-slider";
import { Reveal } from "@/components/motion/reveal";
import { Badge, Image } from "@/components/primitives";
import type { Project, UiStrings } from "@/lib/schema";

type ProjectGridProps = {
  projects: Project[];
  /** slug -> display name lookups for the meta line. */
  serviceNames: Record<string, string>;
  areaNames: Record<string, string>;
  labels: UiStrings["slider"] & UiStrings["projects"] & { sample: string };
  headingLevel?: 2 | 3;
  /** site.json features.lite: static before/after pair instead of the interactive slider (no JS). */
  lite?: boolean;
};

/** Before/after project cards, two per row on large screens. */
export function ProjectGrid({ projects, serviceNames, areaNames, labels, headingLevel = 3, lite = false }: ProjectGridProps) {
  const Title = `h${headingLevel}` as const;
  return (
    <ul className="grid gap-8 md:grid-cols-2">
      {projects.map((project) => (
        <li key={project.slug}>
          <Reveal className="flex h-full flex-col gap-4">
            {lite ? (
              <div className="grid grid-cols-2 gap-2">
                {([
                  [project.before, labels.before],
                  [project.after, labels.after],
                ] as const).map(([image, label]) => (
                  <figure key={label} className="relative overflow-hidden rounded-xl border">
                    <Image image={image} sizes="(min-width: 768px) 25vw, 50vw" className="aspect-[4/3] h-auto w-full object-cover" />
                    <figcaption className="absolute top-2 left-2 rounded-full bg-foreground/80 px-2 py-0.5 text-xs font-semibold text-background">
                      {label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <BeforeAfterSlider
                before={project.before}
                after={project.after}
                labels={labels}
                sizes="(min-width: 768px) 50vw, 100vw"
              />
            )}
            <div className="flex items-start justify-between gap-3">
              <Title className="font-heading text-lg font-semibold">{project.title}</Title>
              {project.sample ? <Badge variant="secondary">{labels.sample}</Badge> : null}
            </div>
            <p className="text-muted-foreground">{project.summary}</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
              {[
                [labels.service, serviceNames[project.service] ?? project.service],
                [labels.location, areaNames[project.area] ?? project.area],
                [labels.duration, project.duration],
                [labels.cost, project.cost],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
