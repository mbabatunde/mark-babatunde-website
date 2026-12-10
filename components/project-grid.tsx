import { ArrowUpRight } from "lucide-react"
import type { Project } from "@/lib/projects"

export function ProjectGrid({ projects, full = false }: { projects: Project[]; full?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {projects.map((project) => (
        <li key={project.url}>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="lift group flex h-full flex-col rounded-xl border border-border bg-card p-5"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="font-medium">{project.name}</span>
              <ArrowUpRight
                className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <span className="mt-1.5 flex-1 text-sm text-pretty text-muted-foreground">
              {full ? project.description : project.summary[0].toUpperCase() + project.summary.slice(1) + "."}
            </span>
            <span className="mt-4 text-xs text-muted-foreground">{project.kind}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
