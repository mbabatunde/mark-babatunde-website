"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { MotionConfig, motion } from "motion/react"
import { Menu, Search, X } from "lucide-react"
import { openCommandMenu } from "@/components/command-menu"
import { SectionKeys } from "@/components/section-keys"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { COLUMN } from "@/lib/layout"
import { NAV_LINKS, isCurrent } from "@/lib/nav"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"

// The current-page pill travels with a short spring; the hover pill tracks the
// pointer faster and without bounce, so it never lags behind the cursor.
const SPRING = { type: "spring", bounce: 0.15, duration: 0.4 } as const
const HOVER = { type: "spring", bounce: 0, duration: 0.25 } as const

// Lives in the root layout, so it stays put between pages and the
// current-page pill can slide from one link to the next.
export function SiteHeader() {
  // The home page opens with the name itself, so the header leaves it out
  // there (it keeps its place, so nothing shifts between pages).
  const home = usePathname() === "/"
  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      {/* Named so a page change leaves it out of the cross-fade: it stays
          perfectly still, and the current-page pill slides on its own. */}
      <header
        style={{ viewTransitionName: "site-header" }}
        className={cn(COLUMN, "flex items-center justify-between gap-6 py-3 sm:py-7 short:py-4")}
      >
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Link
          href="/"
          aria-hidden={home || undefined}
          tabIndex={home ? -1 : undefined}
          className={cn(
            "press -ml-1 inline-flex min-h-11 items-center rounded-full px-1 font-medium tracking-tight transition-opacity duration-200 hover:opacity-70",
            home && "pointer-events-none opacity-0"
          )}
        >
          Mark Babatunde
        </Link>
        <div className="flex items-center gap-1">
          <DesktopNav />
          <SearchButton />
          <div className="-mr-2 flex items-center">
            <ThemeToggle />
            <PhoneMenu />
          </div>
        </div>
      </header>
    </MotionConfig>
  )
}

function DesktopNav() {
  const pathname = usePathname()
  const [hovered, setHovered] = useState<string | null>(null)
  // Which link shows its keys. It opens after the tooltip delay, and stays
  // open through a click, so the keys are still there as the page arrives.
  const [keysFor, setKeysFor] = useState<string | null>(null)

  return (
    <nav aria-label="Sections" className="hidden md:block">
      <ul className="flex items-center text-sm" onPointerLeave={() => setHovered(null)}>
        {NAV_LINKS.filter((link) => link.href !== "/").map((link) => {
          const current = isCurrent(pathname, link.href)
          return (
            <li key={link.href} className="relative">
              <Tooltip
                open={keysFor === link.href}
                delayDuration={300}
                onOpenChange={(open) => open && setKeysFor(link.href)}
              >
                <TooltipTrigger asChild>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    aria-keyshortcuts={`G ${link.key.toUpperCase()}`}
                    onPointerEnter={() => setHovered(link.href)}
                    onPointerLeave={(event) => {
                      const link = event.currentTarget
                      // The page cross-fade briefly covers everything, which
                      // reads as the pointer leaving to the page itself. Then
                      // wait for the pointer to really move off the link.
                      const to = event.relatedTarget
                      if (to && to !== document.documentElement) setKeysFor(null)
                      else
                        document.addEventListener(
                          "pointermove",
                          (move) => !link.contains(move.target as Node) && setKeysFor(null),
                          { once: true }
                        )
                    }}
                    onFocus={() => setHovered(link.href)}
                    onBlur={() => {
                      setHovered(null)
                      setKeysFor(null)
                    }}
                    className={cn(
                      "relative z-10 flex h-9 items-center rounded-full px-3 transition-colors duration-150",
                      current ? "text-background" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                </TooltipTrigger>
                <TooltipContent hideArrow sideOffset={8} className="border border-border bg-popover px-2 py-1.5 text-popover-foreground shadow-float">
                  <SectionKeys href={link.href} />
                </TooltipContent>
              </Tooltip>
              {/* A light pill follows the pointer; the current page keeps a firmer one. */}
              {hovered === link.href && !current && (
                <motion.span layoutId="nav-hover" transition={HOVER} className="absolute inset-0 rounded-full bg-secondary" />
              )}
              {current && <motion.span layoutId="nav-current" className="absolute inset-0 rounded-full bg-foreground" />}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SearchButton() {
  return (
    <button
      type="button"
      onClick={openCommandMenu}
      aria-keyshortcuts="Meta+K Control+K"
      className="press flex h-9 items-center gap-2 rounded-full px-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground active:bg-secondary pointer-coarse:h-11 md:ml-1 md:pr-1.5"
    >
      <Search className="size-4 md:size-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">Search</span>
      <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 text-2xs font-medium leading-none md:inline">
        ⌘K
      </kbd>
    </button>
  )
}

// On narrow screens the links fold into a menu that opens from the button,
// growing out of its corner. The button stays put, so focus has a home.
function PhoneMenu() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  // The menu hangs just under the button, wherever the page is scrolled.
  const [top, setTop] = useState(0)

  // A link inside the menu navigates; close it once the page changes.
  useEffect(() => setOpen(false), [pathname])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next && trigger.current) setTop(trigger.current.getBoundingClientRect().bottom + 8)
        setOpen(next)
      }}
    >
      <Dialog.Trigger asChild>
        <button
          ref={trigger}
          type="button"
          aria-label={open ? "Close menu" : "Menu"}
          className="press relative grid size-11 place-items-center rounded-full text-muted-foreground active:bg-secondary md:hidden"
        >
          <Menu
            data-hidden={open}
            className="icon-swap col-start-1 row-start-1 size-4.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <X
            data-hidden={!open}
            className="icon-swap col-start-1 row-start-1 size-4.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      </Dialog.Trigger>

      {/* CSS animations, which the browser runs off the main thread: they stay
          smooth while React mounts the menu on a slow phone. */}
      <Dialog.Portal>
        <Dialog.Overlay className="palette-overlay fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          // Hand focus back to the button without scrolling to it: when a link
          // in the menu navigates, that scroll would fight the new page's
          // scroll to the top.
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            trigger.current?.focus({ preventScroll: true })
          }}
          style={{ top }}
          className="menu-panel fixed inset-x-3 z-50 rounded-3xl border border-border bg-popover p-2 shadow-overlay outline-none"
        >
          <Dialog.Title className="sr-only">Sections</Dialog.Title>
          <nav aria-label="Sections">
            <ul className="grid grid-cols-2 gap-1">
              {NAV_LINKS.map((link) => {
                const here = isCurrent(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={here ? "page" : undefined}
                      onClick={() => here && setOpen(false)}
                      className={cn(
                        "press flex h-14 items-center rounded-2xl px-4 text-md",
                        here ? "bg-foreground font-medium text-background" : "text-muted-foreground active:bg-secondary active:text-foreground"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
