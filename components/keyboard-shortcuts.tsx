"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { X } from "lucide-react"
import { openCommandMenu } from "@/components/command-menu"
import { Kbd } from "@/components/ui/kbd"
import { switchTheme } from "@/lib/theme-switch"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { SECTION_SHORTCUTS, isTyping, parentPath } from "@/lib/shortcuts"
import { cn } from "@/lib/utils"

const OPEN_EVENT = "shortcuts:open"

/** Opens the keyboard shortcuts list from anywhere, e.g. the footer. */
export function openShortcuts() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

// How long G waits for its letter.
const SEQUENCE_MS = 1500
const SPRING = { type: "spring", bounce: 0.15, duration: 0.3 } as const

const noop = () => () => {}
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/**
 * Every shortcut on the site, and the list that shows them. Press ? for the
 * list, G then a letter for a section, [ to go back, / to search, T for the
 * theme. Letters typed into a field stay text.
 */
/** Marks the page as keyboard-driven while keys move focus, so focus rings show only then. */
function useKeyboardMode() {
  useEffect(() => {
    const root = document.documentElement
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (/^(Tab|Arrow|Enter$| $|Escape$|Home$|End$|Page)/.test(event.key)) root.dataset.keyboard = ""
    }
    const onPointer = () => delete root.dataset.keyboard
    window.addEventListener("keydown", onKey, true)
    window.addEventListener("pointerdown", onPointer, true)
    return () => {
      window.removeEventListener("keydown", onKey, true)
      window.removeEventListener("pointerdown", onPointer, true)
    }
  }, [])
}

export function KeyboardShortcuts() {
  useKeyboardMode()
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  // G was pressed and is waiting for a letter.
  const [waiting, setWaiting] = useState(false)
  // The last key pressed, lit up in the list for a moment.
  const [pressed, setPressed] = useState<string | null>(null)
  const waitingRef = useRef(false)
  const waitTimer = useRef<number | undefined>(undefined)
  const pressTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const wait = (on: boolean) => {
      waitingRef.current = on
      setWaiting(on)
      window.clearTimeout(waitTimer.current)
      if (on) waitTimer.current = window.setTimeout(() => wait(false), SEQUENCE_MS)
    }
    // Up a level, like the back arrow: a section goes home, a post to its section.
    const back = () => {
      if (pathname !== "/") router.push(parentPath(pathname))
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key

      // Only the list and the hint show presses; elsewhere there's nothing to light up.
      if (open || waitingRef.current) {
        setPressed(key)
        window.clearTimeout(pressTimer.current)
        pressTimer.current = window.setTimeout(() => setPressed(null), 180)
      }

      if (waitingRef.current) {
        wait(false)
        const section = SECTION_SHORTCUTS.find((link) => link.key === key)
        if (!section) return
        event.preventDefault()
        setOpen(false)
        router.push(section.href)
        return
      }

      switch (key) {
        case "g":
          if (!event.repeat) wait(true)
          break
        case "?":
          setOpen((value) => !value)
          break
        case "/":
          setOpen(false)
          openCommandMenu()
          break
        case "[":
          setOpen(false)
          back()
          break
        case "t":
          switchTheme(resolvedTheme === "dark" ? "light" : "dark", setTheme)
          break
        default:
          return
      }
      event.preventDefault()
    }
    const show = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener(OPEN_EVENT, show)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(OPEN_EVENT, show)
    }
  }, [open, router, pathname, resolvedTheme, setTheme])

  useEffect(
    () => () => {
      window.clearTimeout(waitTimer.current)
      window.clearTimeout(pressTimer.current)
    },
    []
  )

  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      <ShortcutList open={open} onOpenChange={setOpen} waiting={waiting} pressed={pressed} pathname={pathname} />
      <SectionHint show={waiting && !open} pressed={pressed} />
    </MotionConfig>
  )
}

/** A key cap that dips when its key is pressed, and stays lit while it waits. */
function Key({ children, lit }: { children: React.ReactNode; lit?: boolean }) {
  return (
    <Kbd
      data-lit={lit || undefined}
      className="h-6 min-w-6 rounded-md border border-border bg-background px-1.5 text-2xs font-medium text-muted-foreground shadow-key transition-[scale,background-color,color,box-shadow] duration-150 ease-out data-lit:scale-90 data-lit:bg-foreground data-lit:text-background data-lit:shadow-none motion-reduce:transition-none"
    >
      {children}
    </Kbd>
  )
}

function Row({ label, dim, children }: { label: React.ReactNode; dim?: boolean; children: React.ReactNode }) {
  return (
    <li
      data-dim={dim || undefined}
      className="flex min-h-10 items-center justify-between gap-4 rounded-xl px-3 transition-opacity duration-200 data-dim:opacity-35"
    >
      <span className="text-sm">{label}</span>
      <span className="flex shrink-0 items-center gap-1">{children}</span>
    </li>
  )
}

function ShortcutList({
  open,
  onOpenChange,
  waiting,
  pressed,
  pathname,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  waiting: boolean
  pressed: string | null
  pathname: string
}) {
  // Only rendered once the list opens, so the server never needs to guess.
  const mac = useSyncExternalStore(noop, isMac, () => true)
  const { remember, onCloseAutoFocus } = useReturnFocus()
  const heading = "px-3 pb-1.5 text-xs font-medium text-muted-foreground"
  const then = <span className="px-0.5 text-xs text-muted-foreground">then</span>

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="palette-overlay fixed inset-0 z-50 bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          // Focus the panel, not its close button: it's opened from the
          // keyboard, so a ring on the button would be the first thing seen.
          onOpenAutoFocus={(event) => {
            remember()
            event.preventDefault()
            ;(event.currentTarget as HTMLElement | null)?.focus()
          }}
          onCloseAutoFocus={onCloseAutoFocus}
          className="palette fixed inset-x-2 top-1/2 z-50 flex max-h-[calc(100dvh-1rem)] -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-overlay outline-none sm:inset-x-auto sm:left-1/2 sm:w-[40rem] sm:-translate-x-1/2"
        >
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border py-2 pr-2 pl-5">
            <Dialog.Title className="text-sm font-medium">Keyboard shortcuts</Dialog.Title>
            <Dialog.Close className="press grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground pointer-coarse:size-11">
              <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">Close</span>
            </Dialog.Close>
          </div>

          {/* Two columns when there's room, one when there isn't. */}
          <div className="grid min-h-0 gap-x-4 gap-y-5 overflow-y-auto overscroll-contain p-2 pt-4 sm:grid-cols-2">
            <section aria-label="Go to">
              <h3 className={heading}>Go to</h3>
              <ul>
                {SECTION_SHORTCUTS.map((link) => (
                  <Row
                    key={link.href}
                    label={
                      <>
                        {link.label}
                        {pathname === link.href && <span className="ml-2 text-xs text-muted-foreground">You&apos;re here</span>}
                      </>
                    }
                  >
                    <Key lit={waiting || pressed === "g"}>G</Key>
                    {then}
                    <Key lit={pressed === link.key}>{link.key.toUpperCase()}</Key>
                  </Row>
                ))}
              </ul>
            </section>

            <section aria-label="General">
              <h3 className={heading}>General</h3>
              <ul>
                <Row label="Go back" dim={waiting}>
                  <Key lit={pressed === "["}>[</Key>
                </Row>
                <Row label="Search" dim={waiting}>
                  <Key lit={pressed === "/"}>/</Key>
                  <span className="px-0.5 text-xs text-muted-foreground">or</span>
                  <Key>{mac ? "⌘" : "Ctrl"}</Key>
                  <Key>K</Key>
                </Row>
                <Row label="Switch theme" dim={waiting}>
                  <Key lit={pressed === "t"}>T</Key>
                </Row>
                <Row label="Show shortcuts" dim={waiting}>
                  <Key lit={pressed === "?"}>?</Key>
                </Row>
                <Row label="Close a panel" dim={waiting}>
                  <Key lit={pressed === "Escape"}>Esc</Key>
                </Row>
              </ul>
            </section>
          </div>

          <p className="shrink-0 border-t border-border px-5 py-2.5 text-xs text-muted-foreground" aria-live="polite">
            {waiting ? "Now press a section’s letter." : "Shortcuts pause while you type in a field."}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/**
 * After G, a small card rises from the bottom with every section's letter, so
 * nobody has to remember them. It goes once a letter is pressed, or after a
 * moment.
 */
function SectionHint({ show, pressed }: { show: boolean; pressed: string | null }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.99, transition: { duration: 0.12 } }}
          className="fixed bottom-6 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl border border-border bg-popover px-3 py-2.5 shadow-float"
        >
          <p className="sr-only">Go to a section: press its letter.</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground" aria-hidden="true">
            <li className="flex items-center gap-1.5 pr-1 font-medium text-foreground">
              <Key lit>G</Key>
              Go to
            </li>
            {SECTION_SHORTCUTS.map((link) => (
              <li key={link.href} className={cn("flex items-center gap-1.5", pressed === link.key && "text-foreground")}>
                <Key lit={pressed === link.key}>{link.key.toUpperCase()}</Key>
                {link.label}
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
