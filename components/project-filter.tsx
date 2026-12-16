"use client"

import { useRef, useState } from "react"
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

  // The filter lives here, not in the address. Next.js turns any change to
  // the address into a navigation, and that ran the whole page's cross-fade
  // and scroll reset on every tag. The address is still written, for links,
  // without telling the router.
  const [chosen, setChosen] = useState<string | null | undefined>(undefined)
  const active = chosen !== undefined ? chosen : (kinds.find((kind) => tagSlug(kind) === tag) ?? null)
  const shown = active ? projects.filter((project) => project.kind === active) : projects

  // A shorter list makes the page shorter. Scrolled down, the browser would
  // pull the page up to fit, jumping the tags out from under the pointer, so
  // the list keeps enough height that what's on screen stays put.
  const list = useRef<HTMLDivElement>(null)
  const [floor, setFloor] = useState(0)

  function choose(kind: string | null) {
    if (kind === active) return
    const box = list.current
    if (box) {
      const below = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight)
      setFloor(Math.max(0, box.offsetHeight - below))
    }
    setChosen(kind)
    const url = new URL(window.location.href)
    if (kind) url.searchParams.set("tag", tagSlug(kind))
    else url.searchParams.delete("tag")
    // The unpatched History API: Next.js wraps history.replaceState and would
    // navigate. Keep its state object so Back still works.
    History.prototype.replaceState.call(window.history, window.history.state, "", url)
  }

  const tags = [{ kind: null, label: "All", count: projects.length }, ...kinds.map((kind) => ({ kind, label: kind, count: counts.get(kind)! }))]

  return (
    <>
      {/* Plain words with their counts; the chosen one is underlined, like the
          current page in the nav. One line always: on a narrow phone it
          scrolls sideways instead of wrapping into a second row. */}
      <div role="group" aria-label="Filter by type" className="-mx-6 mb-6 flex gap-x-5 overflow-x-auto px-6 whitespace-nowrap [scrollbar-width:none] sm:mx-0 sm:mb-8 sm:gap-x-6 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {tags.map(({ kind, label, count }) => {
          const pressed = kind === active
          return (
            <button
              key={label}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(kind)}
              className={cn(
                "inline-flex shrink-0 min-h-9 items-baseline gap-1.5 pt-2 text-sm underline-offset-[6px] transition-colors duration-150 pointer-coarse:min-h-11",
                pressed ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className={pressed ? "underline decoration-1" : undefined}>{label}</span>
              <span className="font-mono text-2xs tabular-nums text-muted-foreground">{count}</span>
            </button>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {active ? `Showing ${shown.length} ${active} ${shown.length === 1 ? "project" : "projects"}` : `Showing all ${shown.length} projects`}
      </p>
      <div ref={list} style={floor ? { minHeight: floor } : undefined}>
        <ProjectList projects={shown} />
      </div>
    </>
  )
}
