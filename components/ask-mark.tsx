"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import { ArrowUpRight, MessageCircle, RotateCcw, X } from "lucide-react"
import { Drawer as Sheet } from "vaul"
import { useIsMobile } from "@/hooks/use-mobile"
import { ASK_MARK, type AskMarkEntry } from "@/lib/ask-mark"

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
            className="press fixed bottom-[max(env(safe-area-inset-bottom),1rem)] left-4 z-40 flex h-11 items-center gap-2 rounded-full border border-border bg-popover/90 pr-4 pl-3.5 text-sm font-medium shadow-[0_8px_30px_-12px_rgb(0_0_0/0.3)] backdrop-blur-md hover:bg-secondary sm:bottom-6 sm:left-6"
          >
            <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Ask Mark
          </motion.button>
        )}
      </AnimatePresence>

      {phone ? (
        <Sheet.Root open={open} onOpenChange={setOpen}>
          <Sheet.Portal>
            <Sheet.Overlay className="fixed inset-0 z-50 bg-black/30" />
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
                  <motion.aside
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24, transition: { duration: 0.15 } }}
                    className="fixed top-3 bottom-3 left-3 z-50 flex w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-[0_24px_60px_-20px_rgb(0_0_0/0.3)] outline-none"
                  >
                    <Header onClose={() => setOpen(false)} onReset={reset} canReset={messages.length > 0} Title={Dialog.Title} />
                    {thread}
                  </motion.aside>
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
  const icon =
    "press grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-35 pointer-coarse:size-11"
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border py-2 pr-2 pl-4">
      <div className="flex items-center gap-2.5">
        <Avatar />
        <Title className="text-sm font-medium">Ask Mark</Title>
      </div>
      <div className="flex items-center">
        <button type="button" onClick={onReset} disabled={!canReset} className={icon}>
          <RotateCcw className="size-4" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Start over</span>
        </button>
        <button type="button" onClick={onClose} className={icon}>
          <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Close</span>
        </button>
      </div>
    </div>
  )
}

function Avatar() {
  return (
    <span
      aria-hidden="true"
      className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-[11px] font-semibold text-background"
    >
      MB
    </span>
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
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        <ol className="space-y-5">
          <li className="flex gap-2.5">
            <Avatar />
            <p className="pt-1 text-[15px] text-pretty">
              Hey, I&apos;m Mark. Pick a question below and I&apos;ll answer it.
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

      <div className="shrink-0 border-t border-border px-4 pt-3 pb-3">
        {remaining.length > 0 ? (
          <>
            <p className="mb-2 text-xs text-muted-foreground">Suggested</p>
            <ul className="flex flex-wrap gap-1.5">
              {remaining.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onAsk(entry)}
                    className="press min-h-9 rounded-full border border-border bg-background px-3 text-sm hover:border-input hover:bg-secondary disabled:opacity-50 pointer-coarse:min-h-11"
                  >
                    {entry.question}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            That&apos;s everything for now.
            <button
              type="button"
              onClick={onReset}
              className="press inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-foreground hover:bg-secondary pointer-coarse:min-h-11"
            >
              <RotateCcw className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              Start over
            </button>
          </div>
        )}
        <p className="mt-3 text-[11px] text-muted-foreground">Answers are written by Mark, not generated.</p>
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
  const words = entry.answer.split(" ")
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
    onDone(entry.answer)
  }, [done, live, entry.answer, onBusy, onDone])

  return (
    <>
      <li className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-3.5 py-2 text-[15px]">{entry.question}</p>
      </li>
      <li className="flex gap-2.5">
        <Avatar />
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
          <p className="pt-1 text-[15px] text-pretty">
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
  const content = /^https?:\/\//.test(word) ? (
    <a href={word} target="_blank" rel="noopener noreferrer" className="text-link inline-flex items-baseline gap-0.5">
      {word.replace(/^https?:\/\//, "")}
      <ArrowUpRight className="size-3 self-center" strokeWidth={1.75} aria-hidden="true" />
    </a>
  ) : (
    word
  )
  return (
    <span className="animate-in fade-in-0 duration-300 motion-reduce:animate-none">
      {content}{" "}
    </span>
  )
}
