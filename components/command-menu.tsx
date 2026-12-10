"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { ArrowUpRight, CornerDownLeft, Link2, MessageCircle, Moon, Sun } from "lucide-react"
import { openAskMark } from "@/components/ask-mark"
import { toast } from "sonner"
import { BrandIcon } from "@/components/brand-icons"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { NAV_LINKS, isCurrent } from "@/lib/nav"
import { projects } from "@/lib/projects"
import { SOCIAL_LINKS } from "@/lib/social"

const OPEN_EVENT = "command-menu:open"

/** Opens the command menu from anywhere, e.g. a header button. */
export function openCommandMenu() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function CommandMenu() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    const show = () => setOpen(true)
    const onKey = (event: KeyboardEvent) => {
      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener(OPEN_EVENT, show)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener(OPEN_EVENT, show)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  const run = (action: () => void) => {
    setOpen(false)
    action()
  }

  const external = (url: string) => run(() => window.open(url, "_blank", "noopener,noreferrer"))

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Go to"
      description="Jump to a page, a project, or a setting."
      showCloseButton={false}
      className="top-[18%] translate-y-0 rounded-2xl sm:max-w-md"
    >
      {/* 16px on touch screens, so iOS doesn't zoom the page when the field takes focus. */}
      <CommandInput placeholder="Where to?" className="pointer-coarse:text-base" />
      <CommandList className="max-h-[min(24rem,60svh)]">
        <CommandEmpty>Nothing matches that.</CommandEmpty>
        <CommandGroup heading="Ask">
          <CommandItem value="ask mark questions chat" onSelect={() => run(openAskMark)}>
            <MessageCircle strokeWidth={1.75} />
            Ask Mark a question
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Pages">
          {NAV_LINKS.map((link) => (
            <CommandItem key={link.href} value={`page ${link.label}`} onSelect={() => run(() => router.push(link.href))}>
              {link.label}
              {isCurrent(pathname, link.href) && <CommandShortcut>Here</CommandShortcut>}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Projects">
          {projects.map((project) => (
            <CommandItem key={project.url} value={`project ${project.name} ${project.kind}`} onSelect={() => external(project.url)}>
              {project.name}
              <CommandShortcut>{project.kind}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Elsewhere">
          {SOCIAL_LINKS.map((link) => (
            <CommandItem key={link.href} value={`social ${link.label}`} onSelect={() => external(link.href)}>
              <BrandIcon brand={link.brand} colored={link.brand !== "GitHub"} className="size-4" />
              {link.label}
              <ArrowUpRight className="ml-auto text-muted-foreground" strokeWidth={1.75} />
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="More">
          <CommandItem
            value="theme dark light mode"
            onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
          >
            {resolvedTheme === "dark" ? <Sun strokeWidth={1.75} /> : <Moon strokeWidth={1.75} />}
            {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
          </CommandItem>
          <CommandItem
            value="copy link share url"
            onSelect={() =>
              run(() =>
                navigator.clipboard.writeText(location.href).then(
                  () => toast("Link copied", { description: location.href.replace(/^https?:\/\//, "") }),
                  () => toast("Couldn't copy the link")
                )
              )
            }
          >
            <Link2 strokeWidth={1.75} />
            Copy link to this page
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CornerDownLeft className="size-3" strokeWidth={1.75} aria-hidden="true" /> to open
        </span>
        <span>esc to close</span>
      </div>
    </CommandDialog>
  )
}
