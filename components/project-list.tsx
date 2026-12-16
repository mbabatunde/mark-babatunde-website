import { ArrowUpRight } from "lucide-react"
import { BrandIcon } from "@/components/brand-icon"
import type { Project } from "@/lib/projects"
import { cn } from "@/lib/utils"

export function ProjectLogo({ project, className }: { project: Project; className?: string }) {
  if (project.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.logo} alt="" width={40} height={40} loading="lazy" className={cn("size-10 rounded-md", className)} />
  }
  // A project that lives on GitHub wears its mark; anything else, its initials.
  const onGitHub = new URL(project.url).hostname === "github.com"
  return (
    <span
      aria-hidden="true"
      className={cn("grid size-10 place-items-center rounded-md bg-foreground text-xs font-semibold text-background", className)}
    >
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

/**
 * Projects as plain rows between hairlines: the project's favicon, its name
 * and a line about it, its kind on the right. Each row opens the project.
 */
export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="dim-siblings divide-y divide-border border-y border-border">
      {projects.map((project) => (
        <li key={project.url}>
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-4 py-5 transition-opacity active:opacity-60"
          >
            {/* One line tall, so the favicon sits level with the name. */}
            <span className="flex h-[1lh] shrink-0 items-center">
              <ProjectLogo project={project} className="size-6 rounded-[4px] text-[0.5625rem] [&_svg]:size-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 font-medium">
                  <span className="row-link">{project.name}</span>
                  <ArrowUpRight
                    className="nudge-xy ml-1 inline size-3.5 align-[-0.1em] text-muted-foreground group-hover:text-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
                <span className="label shrink-0 text-muted-foreground">{project.kind}</span>
              </span>
              <span className="mt-1 block text-sm text-pretty text-muted-foreground">{project.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
