import type { Metadata } from "next"
import { Suspense } from "react"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectFilter, ProjectFilterFromUrl } from "@/components/project-filter"
import { PROJECTS } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I’ve built and shipped on the web.",
}

export default function ProjectsPage() {
  return (
    <PageWrapper title="Projects" description="Things I’ve built and shipped, mostly for the web and mostly for fun.">
      {/* The page is prerendered with every project; the tag in the address
          is applied in the browser. */}
      <Suspense fallback={<ProjectFilter projects={PROJECTS} tag={null} />}>
        <ProjectFilterFromUrl projects={PROJECTS} />
      </Suspense>
    </PageWrapper>
  )
}
