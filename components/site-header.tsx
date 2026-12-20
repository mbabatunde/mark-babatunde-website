"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { MotionConfig, motion } from "motion/react"
import { Menu, Search, X } from "lucide-react"
import { openCommandMenu } from "@/lib/overlays"
import { BrandIcon } from "@/components/brand-icon"
import { SectionKeys } from "@/components/section-keys"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { COLUMN } from "@/lib/layout"
import { NAV_LINKS, isCurrent } from "@/lib/nav"
import { SOCIAL_LINKS } from "@/lib/social"
import { cn } from "@/lib/utils"
import { PHONE_LAYOUT } from "@/hooks/use-phone-layout"
import { ThemeToggle } from "@/components/theme-toggle"

// The current-page underline travels with a short spring, without bounce.
const SPRING = { type: "spring", bounce: 0, duration: 0.35 } as const

// Lives in the root layout, so it stays put between pages and the
// current-page underline can slide from one link to the next.
export function SiteHeader() {
  // The home page opens with the name itself, so the header leaves it out
  // there (it keeps its place, so nothing shifts between pages).
  const home = usePathname() === "/"
  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      {/* Named so a page change leaves it out of the cross-fade: it stays
          perfectly still, and the current-page underline slides on its own. */}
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
            "press inline-flex min-h-11 items-center font-display text-[1.0625rem] font-semibold leading-none tracking-[-0.025em] transition-opacity duration-200 hover:opacity-70",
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
  // Which link shows its keys. It opens after the tooltip delay, and stays
  // open through a click, so the keys are still there as the page arrives.
  const [keysFor, setKeysFor] = useState<string | null>(null)

  return (
    <nav aria-label="Sections" className="hidden md:block">
      <ul className="flex items-center gap-5 text-sm">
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
                    onBlur={() => setKeysFor(null)}
                    className={cn(
                      "relative flex h-9 items-center transition-colors duration-150",
                      current ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                </TooltipTrigger>
                <TooltipContent hideArrow sideOffset={8} className="rounded-2xl border border-border bg-popover px-3 py-2.5 text-popover-foreground shadow-float">
                  <SectionKeys href={link.href} />
                </TooltipContent>
              </Tooltip>
              {/* A hairline under the current page, sliding between links. */}
              {current && <motion.span layoutId="nav-current" className="pointer-events-none absolute inset-x-0 bottom-1 h-px bg-foreground" />}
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
      className="press flex h-9 items-center gap-2.5 rounded-full px-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground active:bg-secondary pointer-coarse:h-11 md:ml-2 md:h-10 md:pr-2 md:pl-3.5"
    >
      <Search className="size-4 md:size-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">Search</span>
      <kbd className="hidden rounded-[3px] border border-border bg-background px-1.5 py-0.5 font-mono text-2xs leading-none md:inline">
        ⌘K
      </kbd>
    </button>
  )
}

// On narrow screens the links fold into a menu: a sheet under the header
// that the button opens and closes. The button stays put, so focus has a home.
function PhoneMenu() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  // The section just tapped: it takes the dot at once, before its page arrives.
  const [going, setGoing] = useState<string | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  // The sheet starts just under the header, wherever the page is scrolled.
  const [top, setTop] = useState(0)

  // A link inside the menu navigates; close it once the page changes. The new
  // page is already drawn under the sheet, so the sheet's fade reveals it.
  useEffect(() => setOpen(false), [pathname])

  // Every section is fetched while the phone is idle, so a tap in the menu
  // swaps pages at once instead of waiting on the network. (On desktop the
  // header's links do this themselves; on a phone they're folded away.)
  useEffect(() => {
    if (!matchMedia(PHONE_LAYOUT).matches) return
    const fetchAll = () => NAV_LINKS.forEach((link) => router.prefetch(link.href))
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(fetchAll, 2000)
      return () => clearTimeout(timer)
    }
    const idle = requestIdleCallback(fetchAll, { timeout: 4000 })
    return () => cancelIdleCallback(idle)
  }, [router])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next && trigger.current) {
          setTop(trigger.current.closest("header")!.getBoundingClientRect().bottom)
          setGoing(null)
        }
        setOpen(next)
      }}
    >
      <Dialog.Trigger asChild>
        <button
          ref={trigger}
          type="button"
          aria-label={open ? "Close menu" : "Menu"}
          // The sheet leaves the header showing, so this stays a live button that
          // closes it (the open dialog turns pointer events off everywhere else).
          className="press pointer-events-auto relative grid size-11 place-items-center rounded-sm text-muted-foreground active:bg-secondary md:hidden"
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

      {/* A sheet the colour of the page, from under the header to the bottom
          of the screen: the sections as one list in the display face, like
          the home page's index. CSS animations, which the browser runs off
          the main thread, so they stay smooth on a slow phone. */}
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          // Hand focus back to the button without scrolling to it: when a link
          // in the menu navigates, that scroll would fight the new page's
          // scroll to the top.
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            trigger.current?.focus({ preventScroll: true })
          }}
          // A press on the menu button is the button's to handle: it closes the
          // sheet itself, so the sheet mustn't also treat it as a press outside.
          onInteractOutside={(event) => {
            if (trigger.current?.contains(event.target as Node)) event.preventDefault()
          }}
          style={{ top }}
          className="menu-sheet fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-background px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] outline-none sm:px-8"
        >
          <Dialog.Title className="sr-only">Sections</Dialog.Title>
          <nav aria-label="Sections">
            <ul className="border-t border-border">
              {NAV_LINKS.map((link, index) => {
                const here = going ? going === link.href : isCurrent(pathname, link.href)
                return (
                  <li key={link.href} className="menu-row border-b border-border" style={{ "--i": index } as React.CSSProperties}>
                    <Link
                      href={link.href}
                      aria-current={here ? "page" : undefined}
                      onClick={() => {
                        if (isCurrent(pathname, link.href)) return setOpen(false)
                        setGoing(link.href)
                        // The new page arrives in place: the sheet's fade is its entrance.
                        document.documentElement.dataset.menuNav = ""
                      }}
                      className={cn(
                        "flex h-16 items-center justify-between font-display text-[1.75rem] font-semibold tracking-[-0.03em] transition-colors active:text-foreground",
                        here ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {link.label}
                      {/* The current page: a small dot, where the desktop nav has its underline. */}
                      {here && <span aria-hidden="true" className="menu-dot size-2 rounded-full bg-foreground" />}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <ul
            aria-label="Find me on"
            className="menu-row mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-10 text-sm text-muted-foreground"
            style={{ "--i": NAV_LINKS.length } as React.CSSProperties}
          >
            {SOCIAL_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 active:text-foreground"
                >
                  <BrandIcon brand={link.brand} className="size-3.5" />
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          {/* While the sheet is open, the dialog hides the header (and its X)
              from screen readers, so the sheet carries its own way out. */}
          <Dialog.Close className="sr-only focus-visible:not-sr-only focus-visible:mt-4 focus-visible:self-start focus-visible:text-sm">
            Close menu
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
