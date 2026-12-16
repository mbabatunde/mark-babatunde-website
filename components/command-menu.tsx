"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { switchTheme } from "@/lib/theme-switch"
import * as Dialog from "@radix-ui/react-dialog"
import { Command as CommandPrimitive } from "cmdk"
import { ArrowUpRight, CornerDownLeft, Keyboard, Link2, MessageCircle, Moon, Search, Sun } from "lucide-react"
import { toast } from "sonner"
import { BrandIcon } from "@/components/brand-icon"
import { COMMAND_MENU_EVENT, isCommandMenuKey, openAskMark, openShortcuts } from "@/lib/overlays"
import { Toaster } from "@/components/ui/sonner"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { isCurrent } from "@/lib/nav"
import { SECTION_SHORTCUTS } from "@/lib/shortcuts"
import { PROJECTS } from "@/lib/projects"
import { SOCIAL_LINKS } from "@/lib/social"

const TOUCH = "(pointer: coarse)"

/**
 * Every typed word has to appear in the item, so "cas" finds Cassette Player
 * and not every name with a c, an a and an s in it. Matches at the start of a
 * word rank first.
 */
function filter(value: string, search: string, keywords?: string[]) {
  const haystack = `${value} ${keywords?.join(" ") ?? ""}`.toLowerCase()
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return 1
  let score = 0
  for (const word of words) {
    const at = haystack.indexOf(word)
    if (at === -1) return 0
    score += at === 0 || haystack[at - 1] === " " ? 1 : 0.5
  }
  return score / words.length
}

/**
 * The part of the screen the keyboard leaves free. On phones the panel sizes
 * itself to it, so no result ends up hidden behind the keyboard.
 */
function useVisibleViewport(active: boolean) {
  const [area, setArea] = useState<{ height: number; top: number } | null>(null)
  useEffect(() => {
    const viewport = window.visualViewport
    if (!active || !viewport) return
    const update = () => setArea({ height: viewport.height, top: viewport.offsetTop })
    update()
    viewport.addEventListener("resize", update)
    viewport.addEventListener("scroll", update)
    return () => {
      viewport.removeEventListener("resize", update)
      viewport.removeEventListener("scroll", update)
    }
  }, [active])
  return area
}

export function CommandMenu({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const { remember, onCloseAutoFocus } = useReturnFocus()
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const area = useVisibleViewport(open)

  useEffect(() => {
    const show = () => setOpen(true)
    const onKey = (event: KeyboardEvent) => {
      if (isCommandMenuKey(event)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener(COMMAND_MENU_EVENT, show)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener(COMMAND_MENU_EVENT, show)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  const run = (action: () => void) => {
    setOpen(false)
    action()
  }
  const external = (url: string) => run(() => window.open(url, "_blank", "noopener,noreferrer"))

  const item =
    "flex min-h-11 cursor-default items-center gap-3 rounded-xl px-3 text-md outline-none select-none sm:min-h-10 sm:text-sm [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground " +
    // A keyboard highlight on desktop; on touch, the first row isn't "selected", it just answers taps.
    "pointer-fine:data-[selected=true]:bg-secondary active:bg-secondary"
  const group =
    "px-1.5 pb-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
  const hint = "ml-auto text-xs text-muted-foreground"

  return (
    <>
      {/* Its only toasts are its own ("Link copied"), so the toaster loads with it. */}
      <Toaster position="top-center" />
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="palette-overlay fixed inset-0 z-50 bg-scrim" />
          <Dialog.Content
            aria-describedby={undefined}
            // On touch, open on the list instead of the keyboard: every section
            // stays in view, and tapping the field brings the keyboard up.
            onOpenAutoFocus={(event) => {
              remember()
              if (!matchMedia(TOUCH).matches) return
              event.preventDefault()
              ;(event.currentTarget as HTMLElement | null)?.focus()
            }}
            onCloseAutoFocus={onCloseAutoFocus}
            style={
              area
                ? ({ "--palette-top": `${area.top}px`, "--palette-height": `${area.height}px` } as React.CSSProperties)
                : undefined
            }
            className="palette fixed inset-x-2 top-[calc(var(--palette-top,0px)+max(env(safe-area-inset-top),0.5rem))] z-50 flex max-h-[calc(var(--palette-height,100dvh)-1rem)] flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-overlay outline-none sm:inset-x-auto sm:top-[15vh] sm:left-1/2 sm:max-h-[min(30rem,70vh)] sm:w-[34rem] sm:-translate-x-1/2"
          >
            <Dialog.Title className="sr-only">Search</Dialog.Title>
            <CommandPrimitive className="flex min-h-0 flex-1 flex-col" loop filter={filter}>
              <div className="flex shrink-0 items-center gap-2 border-b border-border pr-2 pl-4">
                <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                <CommandPrimitive.Input
                  placeholder="Search pages, projects, links"
                  // 16px on touch screens, so iOS doesn't zoom the page when the field takes focus.
                  className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:h-12 sm:text-sm"
                />
                <Dialog.Close className="press h-11 shrink-0 rounded-full px-3 text-sm font-medium text-muted-foreground active:bg-secondary pointer-fine:hidden">
                  Cancel
                </Dialog.Close>
              </div>
              <CommandPrimitive.List className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain pb-1.5">
                <CommandPrimitive.Empty className="px-4 py-10 text-center text-sm text-muted-foreground">
                  Nothing matches that.
                </CommandPrimitive.Empty>
                <CommandPrimitive.Group heading="Ask" className={group}>
                  <CommandPrimitive.Item value="ask mark questions chat" onSelect={() => run(openAskMark)} className={item}>
                    <MessageCircle strokeWidth={1.75} />
                    Ask Mark a question
                  </CommandPrimitive.Item>
                </CommandPrimitive.Group>
                <CommandPrimitive.Group heading="Pages" className={group}>
                  {SECTION_SHORTCUTS.map((link) => (
                    <CommandPrimitive.Item
                      key={link.href}
                      value={`page ${link.label}`}
                      onSelect={() => run(() => router.push(link.href))}
                      className={item}
                    >
                      {link.label}
                      {isCurrent(pathname, link.href) && <span className={hint}>You&apos;re here</span>}
                    </CommandPrimitive.Item>
                  ))}
                </CommandPrimitive.Group>
                <CommandPrimitive.Group heading="Projects" className={group}>
                  {PROJECTS.map((project) => (
                    <CommandPrimitive.Item
                      key={project.url}
                      value={`project ${project.name} ${project.kind}`}
                      onSelect={() => external(project.url)}
                      className={item}
                    >
                      {project.name}
                      <span className={hint}>{project.kind}</span>
                    </CommandPrimitive.Item>
                  ))}
                </CommandPrimitive.Group>
                <CommandPrimitive.Group heading="Elsewhere" className={group}>
                  {SOCIAL_LINKS.map((link) => (
                    <CommandPrimitive.Item
                      key={link.href}
                      value={`social ${link.label}`}
                      onSelect={() => external(link.href)}
                      className={item}
                    >
                      <BrandIcon brand={link.brand} colored={link.brand !== "GitHub"} className="size-4" />
                      {link.label}
                      <ArrowUpRight className="ml-auto" strokeWidth={1.75} />
                    </CommandPrimitive.Item>
                  ))}
                </CommandPrimitive.Group>
                <CommandPrimitive.Group heading="More" className={group}>
                  <CommandPrimitive.Item
                    value="theme dark light mode"
                    onSelect={() => run(() => switchTheme(resolvedTheme === "dark" ? "light" : "dark", setTheme))}
                    className={item}
                  >
                    {resolvedTheme === "dark" ? <Sun strokeWidth={1.75} /> : <Moon strokeWidth={1.75} />}
                    {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
                  </CommandPrimitive.Item>
                  <CommandPrimitive.Item
                    value="copy link share url"
                    onSelect={() =>
                      run(() =>
                        navigator.clipboard.writeText(location.href).then(
                          () => toast("Link copied", { description: location.href.replace(/^https?:\/\//, "") }),
                          () => toast("Couldn’t copy the link")
                        )
                      )
                    }
                    className={item}
                  >
                    <Link2 strokeWidth={1.75} />
                    Copy link to this page
                  </CommandPrimitive.Item>
                  <CommandPrimitive.Item value="keyboard shortcuts keys hotkeys" onSelect={() => run(openShortcuts)} className={item}>
                    <Keyboard strokeWidth={1.75} />
                    Keyboard shortcuts
                    <span className={hint}>?</span>
                  </CommandPrimitive.Item>
                </CommandPrimitive.Group>
              </CommandPrimitive.List>
              {/* Keyboard hints only mean something with a keyboard. */}
              <div className="hidden shrink-0 items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground pointer-fine:flex">
                <span className="inline-flex items-center gap-1.5">
                  <CornerDownLeft className="size-3" strokeWidth={1.75} aria-hidden="true" /> to open
                </span>
                <span>esc to close</span>
              </div>
            </CommandPrimitive>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
