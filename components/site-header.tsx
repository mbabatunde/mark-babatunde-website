"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { Menu, Search, X } from "lucide-react"
import { openCommandMenu } from "@/components/command-menu"
import { COLUMN } from "@/lib/layout"
import { NAV_LINKS, isCurrent } from "@/lib/nav"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

// One spring for every move in the header: quick, with the slightest settle.
const SPRING = { type: "spring", bounce: 0.15, duration: 0.45 } as const

// Lives in the root layout, so it stays put between pages and the
// current-page pill can slide from one link to the next.
export function SiteHeader() {
  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      <header className={cn(COLUMN, "flex items-center justify-between gap-6 py-5 sm:py-7")}>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Link
          href="/"
          className="press -ml-1 inline-flex min-h-11 items-center rounded-full px-1 font-medium tracking-tight hover:opacity-70"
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

  return (
    <nav aria-label="Sections" className="hidden md:block">
      <ul className="flex items-center text-sm" onPointerLeave={() => setHovered(null)}>
        {NAV_LINKS.filter((link) => link.href !== "/").map((link) => {
          const current = isCurrent(pathname, link.href)
          return (
            <li key={link.href} className="relative">
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                onPointerEnter={() => setHovered(link.href)}
                onFocus={() => setHovered(link.href)}
                onBlur={() => setHovered(null)}
                className={cn(
                  "relative z-10 flex h-9 items-center rounded-full px-3 transition-colors duration-150",
                  current ? "text-background" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
              {/* A light pill follows the pointer; the current page keeps a firmer one. */}
              {hovered === link.href && !current && (
                <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full bg-secondary" />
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
      <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] leading-none md:inline">
        ⌘K
      </kbd>
    </button>
  )
}

// On narrow screens the links fold into a menu: the button grows into a
// panel along the top edge.
function PhoneMenu() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)

  // A link inside the panel navigates; close it once the page changes.
  useEffect(() => setOpen(false), [pathname])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <span className="grid size-11 md:hidden">
        <AnimatePresence initial={false}>
          {!open && (
            <motion.span layoutId="menu" style={{ borderRadius: 999 }} className="grid size-11 place-items-center">
              <Dialog.Trigger asChild>
                <button
                  ref={trigger}
                  type="button"
                  className="press grid size-11 place-items-center rounded-full text-muted-foreground active:bg-secondary"
                >
                  <Menu className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
                  <span className="sr-only">Menu</span>
                </button>
              </Dialog.Trigger>
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-background/60 backdrop-blur-[2px]"
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              // The trigger mounts again as the panel closes; give it focus back.
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                requestAnimationFrame(() => trigger.current?.focus())
              }}
            >
              <motion.div
                layoutId="menu"
                style={{ borderRadius: 28 }}
                className="fixed inset-x-3 top-[max(env(safe-area-inset-top),0.75rem)] z-50 overflow-hidden border border-border bg-popover p-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.3)] outline-none"
              >
                <Dialog.Title className="sr-only">Sections</Dialog.Title>
                <Dialog.Description className="sr-only">Go to a page on this site.</Dialog.Description>
                <motion.nav
                  aria-label="Sections"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.08, duration: 0.2 } }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                >
                  <div className="flex items-center justify-between py-1 pr-1 pl-4">
                    <span className="text-sm text-muted-foreground">Go to</span>
                    <Dialog.Close className="press grid size-11 place-items-center rounded-full text-muted-foreground active:bg-secondary">
                      <X className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
                      <span className="sr-only">Close</span>
                    </Dialog.Close>
                  </div>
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
                              "press flex h-14 items-center rounded-[20px] px-4 text-[15px]",
                              here ? "bg-secondary font-medium" : "text-muted-foreground active:bg-secondary active:text-foreground"
                            )}
                          >
                            {link.label}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </motion.nav>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
