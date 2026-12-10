import type { Metadata } from "next"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectGrid } from "@/components/project-grid"
import { projects } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've built and shipped on the web.",
}

export default function ProjectsPage() {
  return (
    <PageWrapper title="Projects" description="Things I've built and shipped, mostly for the web and mostly for fun.">
      <ProjectGrid projects={projects} full />
    </PageWrapper>
  )
}
