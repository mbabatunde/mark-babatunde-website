"use client"

import { useSearchParams } from "next/navigation"
import { ProjectList } from "@/components/project-list"
import type { Project } from "@/lib/projects"
import { cn } from "@/lib/utils"

/** A project's kind as it appears in the address: "Web app" → "web-app". */
const tagSlug = (kind: string) => kind.toLowerCase().replace(/\s+/g, "-")

/** Reads the tag from ?tag=, so a filtered list can be linked to. */
export function ProjectFilterFromUrl({ projects }: { projects: Project[] }) {
  return <ProjectFilter projects={projects} tag={useSearchParams().get("tag")} />
}

/**
 * Tags for each kind of project, most common first, above the list. Choosing
 * one shows only those projects; "All" clears it.
 */
export function ProjectFilter({ projects, tag }: { projects: Project[]; tag: string | null }) {
  const counts = new Map<string, number>()
  for (const project of projects) counts.set(project.kind, (counts.get(project.kind) ?? 0) + 1)
  const kinds = [...counts].sort((a, b) => b[1] - a[1]).map(([kind]) => kind)

  const active = kinds.find((kind) => tagSlug(kind) === tag) ?? null
  const shown = active ? projects.filter((project) => project.kind === active) : projects

  function choose(kind: string | null) {
    const url = new URL(window.location.href)
    if (kind) url.searchParams.set("tag", tagSlug(kind))
    else url.searchParams.delete("tag")
    // Next.js picks this up in useSearchParams without a navigation.
    window.history.replaceState(null, "", url)
  }

  const tags = [{ kind: null, label: "All", count: projects.length }, ...kinds.map((kind) => ({ kind, label: kind, count: counts.get(kind)! }))]

  return (
    <>
      <div role="group" aria-label="Filter by type" className="mb-6 flex flex-wrap gap-2">
        {tags.map(({ kind, label, count }) => {
          const pressed = kind === active
          return (
            <button
              key={label}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(kind)}
              className={cn(
                "press inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors duration-150 pointer-coarse:min-h-11 pointer-coarse:px-4",
                pressed
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              )}
            >
              {label}
              <span className={cn("tabular-nums", pressed ? "text-background/60" : "text-muted-foreground/70")}>{count}</span>
            </button>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {active ? `Showing ${shown.length} ${active} ${shown.length === 1 ? "project" : "projects"}` : `Showing all ${shown.length} projects`}
      </p>
      <ProjectList projects={shown} full />
    </>
  )
}
