import { ArrowUpRight } from "lucide-react"
import { BrandIcon } from "@/components/brand-icons"
import type { Project } from "@/lib/projects"

function ProjectLogo({ project }: { project: Project }) {
  if (project.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={project.logo} alt="" width={36} height={36} loading="lazy" className="size-9 rounded-[10px]" />
    )
  }
  // A project that lives on GitHub wears its mark; anything else, its initials.
  const onGitHub = new URL(project.url).hostname === "github.com"
  return (
    <span aria-hidden="true" className="grid size-9 place-items-center rounded-[10px] bg-foreground text-xs font-semibold text-background">
      {onGitHub ? (
        <BrandIcon brand="GitHub" className="size-5" />
      ) : (
        project.name
          .split(" ")
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
      )}
    </span>
  )
}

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
              <ProjectLogo project={project} />
              <ArrowUpRight
                className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <span className="mt-4 font-medium">{project.name}</span>
            <span className="mt-1 flex-1 text-sm text-pretty text-muted-foreground">
              {full ? project.description : project.summary[0].toUpperCase() + project.summary.slice(1) + "."}
            </span>
            <span className="mt-4 text-xs text-muted-foreground">{project.kind}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
