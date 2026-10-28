import { AnimatedIcon, HoverGroup } from "@/components/animated-icon"
import { projectDomain, type Project } from "@/lib/projects"

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <div className="divide-y divide-border/70">
      {projects.map((project) => (
        <article key={project.url} className="py-5 first:pt-1">
          <HoverGroup
            href={project.url}
            external
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4"
          >
            <div className="min-w-0">
              <h3 className="text-[1.05rem] font-medium tracking-tight group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                {project.name}
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {project.description}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 pt-0.5 text-sm text-muted-foreground transition-colors group-hover:text-foreground">
              <span className="hidden sm:inline">{projectDomain(project.url)}</span>
              <AnimatedIcon name="arrow-up-right" size={15} />
            </span>
          </HoverGroup>
        </article>
      ))}
    </div>
  )
}
