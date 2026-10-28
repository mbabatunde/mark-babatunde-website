import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectList } from "@/components/project-list"
import { projects } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've built and shipped on the web.",
}

export default function ProjectsPage() {
  return (
    <PageWrapper>
      <PageHeader eyebrow="Things I've built and shipped" title="Projects" />
      <ProjectList projects={projects} />
    </PageWrapper>
  )
}
