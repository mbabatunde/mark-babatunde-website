"use client"

import { useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react"
import { ArrowUpRight, Plus, X } from "lucide-react"
import { BrandIcon } from "@/components/brand-icon"
import type { Project } from "@/lib/projects"
import { cn } from "@/lib/utils"

// The card grows out of its row on one soft spring; the logo, name and
// background all ride it, so they move as one piece.
const SPRING = { type: "spring", visualDuration: 0.45, bounce: 0.12 } as const
const EASE_OUT = [0.23, 1, 0.32, 1] as const
// Rows moving when the Projects list is filtered: on-screen movement, so the
// site's ease-in-out, starting and landing gently.
const LIST = { duration: 0.34, ease: [0.77, 0, 0.175, 1] } as const // --ease-in-out

function capitalize(text: string) {
  return text[0].toUpperCase() + text.slice(1)
}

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
 * Projects as rows. Hovering one dims the rest; opening one grows the row
 * into a card with the full description and a link out.
 */
export function ProjectList({
  projects,
  full = false,
  compact = false,
}: {
  projects: Project[]
  full?: boolean
  /** On desktop, tighter rows with a smaller logo and no kind, for a list in a column. */
  compact?: boolean
}) {
  const [openUrl, setOpenUrl] = useState<string | null>(null)
  // Only the row about to open (or just closed) carries the ids it shares
  // with its card. Shared ids animate every move, so if every row had them,
  // filtering the list would slide each name and logo to its new place.
  // Pressing or focusing a row arms it, a render before the click opens it,
  // so the card has the row's position to grow from.
  const [armedUrl, setArmedUrl] = useState<string | null>(null)
  // Pressing anywhere else disarms it, before that press can change the list
  // (a filter), so the row that just closed doesn't slide either. Leaving it
  // by keyboard does the same, in onBlur below.
  useEffect(() => {
    if (!armedUrl || openUrl) return
    const disarm = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(`[data-row="${armedUrl}"]`)) setArmedUrl(null)
    }
    document.addEventListener("pointerdown", disarm, true)
    return () => document.removeEventListener("pointerdown", disarm, true)
  }, [armedUrl, openUrl])
  const open = projects.find((project) => project.url === openUrl) ?? null
  // Every row is a trigger, so return focus by hand to the one that opened.
  const opener = useRef<HTMLButtonElement | null>(null)

  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      {/* Home and the Projects page both list projects. Each list keeps its
          own shared-element ids, so a row only ever morphs into its own card:
          without this, moving between the pages flew every logo and name
          across the screen to its new spot. */}
      <LayoutGroup id={full ? "projects-page" : "projects-home"}>
      <Dialog.Root open={open !== null} onOpenChange={(next) => !next && setOpenUrl(null)}>
        <ul className="dim-siblings -mx-3">
          {/* popLayout takes leaving rows out of the flow at once, so the
              rows that stay move up while those fade. */}
          <AnimatePresence initial={false} mode="popLayout">
          {projects.map((project) => {
            const isOpen = openUrl === project.url
            return (
              <motion.li
                key={project.url}
                // Filtering: rows that stay glide to their new place, the
                // rest fade out of the way and new ones fade in.
                layout={full ? "position" : false}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15, ease: EASE_OUT } }}
                transition={LIST}
              >
                <Dialog.Trigger asChild>
                  <button
                    type="button"
                    onPointerDown={() => setArmedUrl(project.url)}
                    data-row={project.url}
                    onFocus={() => setArmedUrl(project.url)}
                    // Focus moves into the card as it opens; only a real exit disarms.
                    onBlur={() => openUrl !== project.url && setArmedUrl((url) => (url === project.url ? null : url))}
                    onClick={(event) => {
                      opener.current = event.currentTarget
                      setArmedUrl(project.url)
                      setOpenUrl(project.url)
                    }}
                    className={cn(
                      "group relative flex w-full rounded-2xl px-3 py-3.5 text-left transition-opacity duration-200",
                      compact && "py-2 lg:py-3.5"
                    )}
                  >
                    {/* While its card is open, the row keeps its place but hands its parts to the card. */}
                    {!isOpen && (
                      <motion.span
                        layoutId={armedUrl === project.url ? `card-${slug(project.url)}` : undefined}
                        style={{ borderRadius: 16 }}
                        className="absolute inset-0 transition-colors duration-200 group-hover:bg-card"
                      />
                    )}
                    <RowBody project={project} full={full} compact={compact} shared={!isOpen} linked={armedUrl === project.url} />
                  </button>
                </Dialog.Trigger>
              </motion.li>
            )
          })}
          </AnimatePresence>
        </ul>

        <AnimatePresence>
          {open && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  // No backdrop blur: blurring the whole page every frame is what made the open stutter.
                  className="fixed inset-0 z-50 bg-background/85"
                />
              </Dialog.Overlay>
              <Dialog.Content
                asChild
                forceMount
                aria-describedby={undefined}
                onCloseAutoFocus={(event) => {
                  event.preventDefault()
                  opener.current?.focus({ preventScroll: true })
                }}
              >
                <div
                  className="fixed inset-0 z-50 flex items-end justify-center p-3 outline-none sm:items-center sm:p-6"
                  // The card is centered in a full-screen layer; a click on the layer itself closes it.
                  onClick={(event) => event.target === event.currentTarget && setOpenUrl(null)}
                >
                  <ProjectCard project={open} />
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
      </LayoutGroup>
    </MotionConfig>
  )
}

const fade = "transition-opacity duration-200 ease-out"

function RowBody({
  project,
  full,
  compact,
  shared,
  linked,
}: {
  project: Project
  full: boolean
  compact: boolean
  shared: boolean
  /** Carries the ids it shares with its card. */
  linked: boolean
}) {
  const id = slug(project.url)
  return (
    // While the card is open, the logo and name are in it, so their places
    // here stay empty; the rest fades out, and back in as the card returns.
    <span className={cn("relative flex w-full items-center gap-4", compact && "gap-3 lg:gap-4")}>
      <motion.span layoutId={shared && linked ? `logo-${id}` : undefined} className={cn("shrink-0", !shared && "invisible")}>
        <ProjectLogo project={project} className={compact ? "size-8 rounded-sm" : undefined} />
      </motion.span>
      <span className="min-w-0 flex-1">
        <motion.span layoutId={shared && linked ? `name-${id}` : undefined} className={cn("block w-fit font-medium", !shared && "invisible")}>
          {project.name}
        </motion.span>
        <span
          className={cn(
            fade,
            "mt-0.5 block text-sm text-muted-foreground",
            // text-pretty would undo truncate's single line, so it's one or the other.
            compact ? "mt-0 truncate phone-short:hidden lg:mt-1" : "text-pretty",
            !shared && "opacity-0"
          )}
        >
          {full ? project.description : capitalize(project.summary)}
        </span>
      </span>
      <span
        className={cn(
          fade,
          "hidden shrink-0 text-sm text-muted-foreground sm:block",
          compact && "sm:hidden",
          !shared && "opacity-0"
        )}
      >
        {project.kind}
      </span>
      <Plus
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-[rotate,opacity] duration-200 group-hover:text-foreground motion-safe:group-hover:rotate-90",
          compact && "hidden",
          !shared && "opacity-0 motion-safe:rotate-45"
        )}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </span>
  )
}

const detail = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
  // Gone at once on close, so only the card and its shared parts travel back.
  gone: { opacity: 0, transition: { duration: 0.08 } },
}

function ProjectCard({ project }: { project: Project }) {
  const id = slug(project.url)
  const host = new URL(project.url).hostname.replace(/^www\./, "")
  return (
    // The close button and the details follow the card in, one after another,
    // once it has mostly grown, and are gone at once when it closes.
    <motion.div
      initial="hidden"
      animate="shown"
      exit="gone"
      variants={{ shown: { transition: { delayChildren: 0.18, staggerChildren: 0.05 } } }}
      className="relative w-full max-w-lg"
    >
      <motion.div
        layoutId={`card-${id}`}
        style={{ borderRadius: 28 }}
        className="absolute inset-0 border border-border bg-card shadow-overlay"
      />
      <div className="relative p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <motion.span layoutId={`logo-${id}`}>
            <ProjectLogo project={project} className="size-14 rounded-xl" />
          </motion.span>
          <Dialog.Close asChild>
            <motion.button
              type="button"
              variants={detail}
              className="press -mt-1 -mr-1 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground pointer-coarse:size-11"
            >
              <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">Close</span>
            </motion.button>
          </Dialog.Close>
        </div>
        <Dialog.Title asChild>
          <motion.h2 layoutId={`name-${id}`} className="mt-6 w-fit text-2xl font-semibold tracking-[-0.02em]">
            {project.name}
          </motion.h2>
        </Dialog.Title>
        <motion.div variants={{ shown: { transition: { staggerChildren: 0.05 } } }}>
          <motion.p variants={detail} className="mt-1.5 text-sm break-words text-muted-foreground">
            {project.kind} · {host}
          </motion.p>
          <motion.p variants={detail} className="mt-4 text-lg leading-relaxed text-pretty text-foreground/80">
            {project.description}
          </motion.p>
          <motion.a
            variants={detail}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="press mt-7 flex h-11 items-center justify-between rounded-full bg-foreground pr-3 pl-5 text-sm font-medium text-background hover:opacity-90"
          >
            Open project
            <ArrowUpRight className="nudge-xy size-4" strokeWidth={1.75} aria-hidden="true" />
          </motion.a>
        </motion.div>
      </div>
    </motion.div>
  )
}

function slug(url: string) {
  return url.replace(/[^a-z0-9]+/gi, "-")
}
