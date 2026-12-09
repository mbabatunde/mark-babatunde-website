import type { Metadata } from "next"
import { PageWrapper } from "@/components/page-wrapper"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import { projects } from "@/lib/projects"

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've built and shipped on the web.",
}

export default function ProjectsPage() {
  return (
    <PageWrapper title="Projects">
      <Sections>
        <Section>
          <Note>Things I&apos;ve built and shipped, mostly for the web and mostly for fun.</Note>
        </Section>
        <Section title="Software">
          <Rows className="space-y-4 sm:space-y-4">
            {projects.map((project) => (
              <Row
                key={project.url}
                href={project.url}
                title={project.name}
                description={project.description}
                meta={project.kind}
                wrap
              />
            ))}
          </Rows>
        </Section>
      </Sections>
    </PageWrapper>
  )
}
