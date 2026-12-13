import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { Section } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { ProjectGrid } from "@/components/sections/project-grid";
import { nameMaps, SectionList, sharedSections } from "@/components/sections/registry";
import { getAreas, getProjects, getServices, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/projects";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.projects;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function ProjectsPage() {
  const [site, projects, services, areas, shared] = await Promise.all([
    getSite(),
    getProjects(),
    getServices(),
    getAreas(),
    sharedSections(),
  ]);
  const { ui } = site;
  const page = site.pages.projects;
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          projectGrid: ({ tone }) => (
            <Section tone={tone}>
              <ProjectGrid
                projects={projects}
                {...nameMaps(services, areas)}
                labels={{ ...ui.slider, ...ui.projects, sample: ui.sampleBadge }}
                headingLevel={2}
                lite={site.features.lite}
              />
            </Section>
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
