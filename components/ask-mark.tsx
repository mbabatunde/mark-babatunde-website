"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { ArrowUpRight, MessageCircle, RotateCcw, X } from "lucide-react"
import { Drawer as Sheet } from "vaul"
import { useIsMobile } from "@/hooks/use-mobile"
import { ASK_MARK, plainAnswer, type AskMarkEntry } from "@/lib/ask-mark"
import { BrandIcon } from "@/components/brand-icon"
import { Avatar as AvatarRoot, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

const OPEN_EVENT = "ask-mark:open"

/** Opens the Ask Mark panel from anywhere, e.g. the command menu. */
export function openAskMark() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

interface Message {
  key: number
  entry: AskMarkEntry
}

const SPRING = { type: "spring", bounce: 0.12, duration: 0.45 } as const
// The desktop panel opens like a sheet of glass growing out of the button:
// a soft spring with a little overshoot, then it settles.
const PANEL_IN = { type: "spring", bounce: 0.2, visualDuration: 0.42 } as const
const PANEL_OUT = { duration: 0.18, ease: [0.4, 0, 1, 1] } as const
// How long the "typing" dots show, and the pause between streamed words.
const THINKING_MS = 550
const WORD_MS = 32

function prefersReducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * A floating "Ask Mark" button that opens a small chat: suggested questions
 * as chips, answered from a fixed list. A side panel on the left on larger
 * screens; a bottom sheet you can drag down on phones.
 */
export function AskMark() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const phone = useIsMobile()
  const trigger = useRef<HTMLButtonElement>(null)

  // The button is hidden while the panel is open; once it is back, focus it.
  const restoreFocus = (event: Event) => {
    event.preventDefault()
    requestAnimationFrame(() => trigger.current?.focus())
  }

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, show)
    return () => window.removeEventListener(OPEN_EVENT, show)
  }, [])

  const ask = useCallback((entry: AskMarkEntry) => {
    setMessages((list) => [...list, { key: Date.now(), entry }])
  }, [])
  const reset = useCallback(() => setMessages([]), [])

  const thread = <Thread messages={messages} onAsk={ask} onReset={reset} />

  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      <AnimatePresence>
        {!open && (
          <motion.button
            ref={trigger}
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.12 } }}
            className="press fixed bottom-[max(env(safe-area-inset-bottom),1rem)] left-4 z-40 flex h-11 items-center gap-2 rounded-full border border-border bg-popover pr-4 pl-3.5 text-sm shadow-float hover:bg-secondary sm:bottom-6 sm:left-6"
          >
            <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Ask Mark
          </motion.button>
        )}
      </AnimatePresence>

      {phone ? (
        <Sheet.Root open={open} onOpenChange={setOpen}>
          <Sheet.Portal>
            <Sheet.Overlay className="fixed inset-0 z-50 bg-scrim" />
            <Sheet.Content
              aria-describedby={undefined}
              onCloseAutoFocus={restoreFocus}
              className="fixed inset-x-0 bottom-0 z-50 flex h-[min(85svh,40rem)] flex-col rounded-t-[28px] border-t border-border bg-popover pb-[env(safe-area-inset-bottom)] outline-none"
            >
              <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border" />
              <Header onClose={() => setOpen(false)} onReset={reset} canReset={messages.length > 0} Title={Sheet.Title} />
              {thread}
            </Sheet.Content>
          </Sheet.Portal>
        </Sheet.Root>
      ) : (
        // Non-modal, like a docs assistant: the page stays readable and usable beside it.
        <Dialog.Root open={open} onOpenChange={setOpen} modal={false}>
          <AnimatePresence>
            {open && (
              <Dialog.Portal forceMount>
                <Dialog.Content
                  asChild
                  forceMount
                  aria-describedby={undefined}
                  onInteractOutside={(event) => event.preventDefault()}
                  onCloseAutoFocus={restoreFocus}
                >
                  {/* Frosted glass (.glass-panel in globals.css), grown from the
                      button's corner. One transform string and opacity, not
                      separate scale and y: Motion hands those two to the
                      browser's compositor, so the spring keeps its frames while
                      React mounts the panel on the same tick. The blur radius
                      never animates; only the glass moves over it. */}
                  <motion.div
                    initial={{ opacity: 0, transform: "translateY(16px) scale(0.92)" }}
                    animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transition: PANEL_IN }}
                    exit={{ opacity: 0, transform: "translateY(8px) scale(0.96)", transition: PANEL_OUT }}
                    className="glass-panel fixed top-4 bottom-4 left-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] origin-bottom-left flex-col overflow-hidden rounded-[28px] outline-none sm:top-6 sm:bottom-6 sm:left-6"
                  >
                    <Header onClose={() => setOpen(false)} onReset={reset} canReset={messages.length > 0} Title={Dialog.Title} />
                    {thread}
                  </motion.div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Dialog.Root>
      )}
    </MotionConfig>
  )
}

function Header({
  onClose,
  onReset,
  canReset,
  Title,
}: {
  onClose: () => void
  onReset: () => void
  canReset: boolean
  Title: typeof Dialog.Title
}) {
  const icon = "rounded-full font-normal text-muted-foreground hover:text-foreground pointer-coarse:size-11"
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 py-3 pr-2.5 pl-5">
      <Title className="text-lg tracking-[-0.02em]">Ask Mark</Title>
      <div className="flex items-center">
        <Button variant="ghost" size="icon" onClick={onReset} disabled={!canReset} className={cn(icon, "disabled:opacity-30")}>
          <RotateCcw strokeWidth={1.5} aria-hidden="true" />
          <span className="sr-only">Start over</span>
        </Button>
        <Button variant="ghost" size="icon" onClick={onClose} className={icon}>
          <X strokeWidth={1.5} aria-hidden="true" />
          <span className="sr-only">Close</span>
        </Button>
      </div>
    </div>
  )
}

function Avatar({ className }: { className?: string }) {
  return (
    <AvatarRoot aria-hidden="true" className={cn("size-7 ring-1 ring-border", className)}>
      <AvatarImage src="/ask-mark-avatar.jpg" alt="" />
      <AvatarFallback className="text-2xs text-muted-foreground">MB</AvatarFallback>
    </AvatarRoot>
  )
}

function Thread({
  messages,
  onAsk,
  onReset,
}: {
  messages: Message[]
  onAsk: (entry: AskMarkEntry) => void
  onReset: () => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  // Screen readers hear each answer once, when it has fully arrived.
  const [announcement, setAnnouncement] = useState("")
  const asked = new Set(messages.map((message) => message.entry.id))
  const remaining = ASK_MARK.filter((entry) => !asked.has(entry.id))

  // Glide the newest words into view while an answer streams in, but only
  // when the reader is already at the bottom: never pull them away from
  // something they scrolled back up to read.
  const follow = useCallback(() => {
    const node = scroller.current
    if (!node) return
    const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 120
    if (!nearBottom) return
    node.scrollTo({ top: node.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" })
  }, [])
  useEffect(follow, [messages.length, follow])

  return (
    <>
      {/* Text fades out under the header instead of being cut off by it. */}
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-6 [mask-image:linear-gradient(to_bottom,transparent,black_1.25rem)]">
        <ol className="space-y-6">
          <li className="pb-1">
            <Avatar className="size-11" />
            <p className="mt-4 text-2xl leading-tight tracking-[-0.025em]">Hey, I&apos;m Mark.</p>
            <p className="mt-1.5 text-md leading-relaxed text-muted-foreground">
              Pick a question below and I&apos;ll answer it.
            </p>
          </li>
          {messages.map((message, index) => (
            <Exchange
              key={message.key}
              entry={message.entry}
              // Only the newest answer animates in; older ones are already read.
              live={index === messages.length - 1}
              onProgress={follow}
              onBusy={setBusy}
              onDone={setAnnouncement}
            />
          ))}
        </ol>
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>

      <Separator className="bg-foreground/8" />
      <div className="shrink-0 px-5 pt-4 pb-4">
        {remaining.length > 0 ? (
          <>
            <p className="mb-2.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Suggested</p>
            <ul className="flex flex-wrap gap-1.5">
              {remaining.map((entry) => (
                <li key={entry.id}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => onAsk(entry)}
                    className="press rounded-full border-foreground/10 bg-foreground/[0.04] px-3.5 font-normal shadow-none hover:bg-foreground/[0.08] pointer-coarse:h-11 dark:border-foreground/10 dark:bg-foreground/[0.05] dark:hover:bg-foreground/10"
                  >
                    {entry.question}
                  </Button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            That&apos;s everything for now.
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="press rounded-full font-normal text-foreground pointer-coarse:h-11"
            >
              <RotateCcw className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              Start over
            </Button>
          </div>
        )}
        <p className="mt-4 text-xs text-muted-foreground">Answers are written by Mark, not generated.</p>
      </div>
    </>
  )
}

function Exchange({
  entry,
  live,
  onProgress,
  onBusy,
  onDone,
}: {
  entry: AskMarkEntry
  live: boolean
  onProgress: () => void
  onBusy: (busy: boolean) => void
  onDone: (answer: string) => void
}) {
  // A newline is a word of its own, so it streams in with the rest.
  const words = entry.answer.replace(/\s*\n\s*/g, " \n ").split(" ")
  // Answers stream in only the first time they appear.
  const [shown, setShown] = useState(() => (live ? -1 : words.length))

  useEffect(() => {
    if (shown >= words.length) return
    if (prefersReducedMotion()) {
      setShown(words.length)
      return
    }
    onBusy(true)
    const timer = setTimeout(() => setShown((count) => count + 1), shown < 0 ? THINKING_MS : WORD_MS)
    return () => clearTimeout(timer)
  }, [shown, words.length, onBusy])

  useEffect(() => {
    onProgress()
  }, [shown, onProgress])

  const done = shown >= words.length
  useEffect(() => {
    if (!done || !live) return
    onBusy(false)
    onDone(plainAnswer(entry.answer))
  }, [done, live, entry.answer, onBusy, onDone])

  return (
    <>
      <li className="flex justify-end">
        <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-foreground/[0.07] px-3.5 py-2 text-md leading-snug">{entry.question}</p>
      </li>
      <li className="flex gap-3">
        <Avatar className="mt-0.5" />
        {shown < 0 ? (
          <span role="status" aria-label="Mark is typing" className="flex h-7 items-center gap-1">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none"
                style={{ animationDelay: `${dot * 120}ms`, animationDuration: "900ms" }}
              />
            ))}
          </span>
        ) : (
          <p className="pt-1 text-md leading-relaxed text-pretty text-foreground/80">
            {words.slice(0, Math.max(shown, 0)).map((word, index) => (
              <Word key={index} word={word} />
            ))}
          </p>
        )}
      </li>
    </>
  )
}

function Word({ word }: { word: string }) {
  if (word === "\n") return <br />
  const named = word.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)(.*)$/)
  const email = word.match(/^([^\s@]+@[^\s@]+\.[a-z]{2,})([.,!?]?)$/i)
  let content: React.ReactNode = word
  if (named) {
    const [, label, href, after] = named
    // A LinkedIn link wears the site's LinkedIn mark, in its own blue.
    const linkedIn = new URL(href).hostname.replace(/^www\./, "") === "linkedin.com"
    content = (
      <>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          // "here" alone says nothing out of context, as in a screen reader's
          // list of links; the name starts with the visible word, for voice control.
          aria-label={linkedIn ? `${label} on LinkedIn` : undefined}
          className="text-link inline-flex items-baseline gap-1"
        >
          {linkedIn && <BrandIcon brand="LinkedIn" colored className="size-3.5 self-center" />}
          {label}
        </a>
        {after}
      </>
    )
  } else if (email) {
    content = (
      <>
        <a href={`mailto:${email[1]}`} className="text-link">
          {email[1]}
        </a>
        {email[2]}
      </>
    )
  } else if (/^https?:\/\//.test(word)) {
    content = (
      <a href={word} target="_blank" rel="noopener noreferrer" className="text-link inline-flex items-baseline gap-0.5">
        {word.replace(/^https?:\/\//, "")}
        <ArrowUpRight className="size-3 self-center" strokeWidth={1.75} aria-hidden="true" />
      </a>
    )
  }
  return (
    <span className="animate-in fade-in-0 duration-300 motion-reduce:animate-none">
      {content}{" "}
    </span>
  )
}
