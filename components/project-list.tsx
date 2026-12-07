import { AnimatedIcon, HoverGroup } from "@/components/animated-icon"
import { projectDomain, type Project } from "@/lib/projects"

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <div className="divide-y divide-border">
      {projects.map((project, i) => (
        <article key={project.url} className="py-5 first:pt-1">
          <HoverGroup
            href={project.url}
            external
            className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-x-3"
          >
            <span className="pt-[0.2rem] font-mono text-[0.6875rem] tabular-nums tracking-[0.04em] text-muted-foreground transition-colors group-hover:text-signal">
              P{String(i + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <h3 className="text-[0.95rem] font-medium tracking-tight group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                {project.name}
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {project.description}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 pt-[0.2rem] font-mono text-[0.6875rem] tracking-[0.04em] text-muted-foreground transition-colors group-hover:text-foreground">
              <span className="hidden sm:inline">{projectDomain(project.url)}</span>
              <AnimatedIcon name="arrow-up-right" size={13} />
            </span>
          </HoverGroup>
        </article>
      ))}
    </div>
  )
}
