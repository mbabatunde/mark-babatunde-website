"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { Search, X } from "lucide-react"
import { openCommandMenu } from "@/components/command-menu"
import { Glyph } from "@/components/glyph"
import { NAV_LINKS, isCurrent } from "@/lib/nav"
import { cn } from "@/lib/utils"

// One spring for every move in the dock: quick, with the slightest settle.
const SPRING = { type: "spring", bounce: 0.15, duration: 0.45 } as const

const surface =
  "border border-border/80 bg-popover/80 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.25)] backdrop-blur-xl backdrop-saturate-150"

/** Floating navigation along the bottom edge. */
export function Dock() {
  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] sm:pb-6">
        <DesktopDock />
        <PhoneTray />
      </div>
    </MotionConfig>
  )
}

function DesktopDock() {
  const pathname = usePathname()
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <nav aria-label="Sections" className={cn("pointer-events-auto hidden rounded-full p-1 sm:block", surface)}>
      <ul className="flex items-center text-sm" onPointerLeave={() => setHovered(null)}>
        {NAV_LINKS.map((link) => {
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
                  "relative z-10 flex h-9 items-center rounded-full px-3.5 transition-colors duration-150",
                  current ? "text-background" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
              {/* The hover pill slides between links; the current page's sits under it. */}
              {hovered === link.href && !current && (
                <motion.span layoutId="dock-hover" className="absolute inset-0 rounded-full bg-secondary" />
              )}
              {current && <motion.span layoutId="dock-current" className="absolute inset-0 rounded-full bg-foreground" />}
            </li>
          )
        })}
        <li aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <li>
          <button
            type="button"
            onClick={openCommandMenu}
            className="press flex h-9 items-center gap-2 rounded-full pr-2 pl-3 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Search className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span className="sr-only">Search</span>
            <kbd className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] leading-none">⌘K</kbd>
          </button>
        </li>
      </ul>
    </nav>
  )
}

function PhoneTray() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const current = NAV_LINKS.find((link) => isCurrent(pathname, link.href))

  // A link inside the tray navigates; close it once the page changes.
  useEffect(() => setOpen(false), [pathname])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <AnimatePresence initial={false}>
        {!open && (
          <motion.div
            layoutId="tray"
            style={{ borderRadius: 999 }}
            className={cn("pointer-events-auto flex items-center gap-1 p-1 sm:hidden", surface)}
          >
            <Dialog.Trigger asChild>
              <button
                ref={trigger}
                type="button"
                className="press flex h-11 items-center gap-2.5 rounded-full pr-4 pl-3 text-sm font-medium"
              >
                <Glyph shape={current?.shape ?? "icosa"} className="size-5" />
                <motion.span layout="position">{current?.label ?? "Menu"}</motion.span>
                <span className="text-muted-foreground">· Menu</span>
              </button>
            </Dialog.Trigger>
            <button
              type="button"
              onClick={openCommandMenu}
              className="press grid size-11 place-items-center rounded-full text-muted-foreground active:bg-secondary"
            >
              <Search className="size-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">Search</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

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
              // The trigger mounts again as the tray closes; give it focus back.
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                requestAnimationFrame(() => trigger.current?.focus())
              }}
            >
              <motion.div
                layoutId="tray"
                style={{ borderRadius: 28 }}
                className={cn(
                  "fixed inset-x-3 bottom-[max(env(safe-area-inset-bottom),0.75rem)] z-50 overflow-hidden p-2 outline-none",
                  surface,
                  "bg-popover/95"
                )}
              >
                <Dialog.Title className="sr-only">Sections</Dialog.Title>
                <Dialog.Description className="sr-only">Go to a page on this site.</Dialog.Description>
                <motion.nav
                  aria-label="Sections"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.08, duration: 0.2 } }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                >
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
                              "press flex h-14 items-center gap-3 rounded-[20px] px-4 text-[15px]",
                              here ? "bg-secondary font-medium" : "text-muted-foreground active:bg-secondary active:text-foreground"
                            )}
                          >
                            {here ? (
                              <Glyph shape={link.shape} className="size-5" />
                            ) : (
                              <span aria-hidden="true" className="grid size-5 place-items-center">
                                <span className="size-1 rounded-full bg-muted-foreground/60" />
                              </span>
                            )}
                            {link.label}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                  <Dialog.Close className="press mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-[20px] text-sm text-muted-foreground active:bg-secondary">
                    <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    Close
                  </Dialog.Close>
                </motion.nav>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
