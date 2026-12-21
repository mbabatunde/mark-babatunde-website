"use client"

import { useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { X } from "lucide-react"

/** Red, yellow, blue, left to right. Plain colours that read the same in either theme. */
const CARDS = [
  { id: "red", label: "Red", color: "#e5484d" },
  { id: "yellow", label: "Yellow", color: "#f5c33b" },
  { id: "blue", label: "Blue", color: "#3e63dd" },
] as const
type Card = (typeof CARDS)[number]

/** The open and close: a quick spring with a touch of overshoot, so the card lands rather than stops. */
const SPRING = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } as const
/** The tilt follows the cursor through its own softer spring, so it trails a little. */
const TILT_SPRING = { stiffness: 260, damping: 22, mass: 0.6 }

/* How the three sit: held like a hand of cards, the middle one upright in
   front and raised a little, the outer two tipped out behind it with most of
   their faces showing. They spread wider while the pointer is over them.
   Offsets are in % of the card's own size, which the layout animation keeps
   (em units it doesn't). */
const FAN = [
  { rest: { x: "-62%", rotate: -16, y: "6%" }, open: { x: "-78%", rotate: -22, y: "9%" } },
  { rest: { x: "0%", rotate: 0, y: "-4%" }, open: { x: "0%", rotate: 0, y: "-10%" } },
  { rest: { x: "62%", rotate: 16, y: "6%" }, open: { x: "78%", rotate: 22, y: "9%" } },
]
/** The middle card is in front, the outer two behind it. */
const STACK = [0, 2, 1]

/** Rotates toward the pointer in 3D, like a card held up to the light, and settles flat when it leaves. */
function useTilt(max: number) {
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), TILT_SPRING)
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), TILT_SPRING)
  // A soft highlight that sits where the light would catch the card.
  const shineX = useTransform(px, [-0.5, 0.5], ["20%", "80%"])
  const shineY = useTransform(py, [-0.5, 0.5], ["20%", "80%"])
  const background = useTransform(
    [shineX, shineY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgb(255 255 255 / 0.28), transparent 60%)`
  )

  function onPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - box.left) / box.width - 0.5)
    py.set((event.clientY - box.top) / box.height - 0.5)
  }
  function onPointerLeave() {
    px.set(0)
    py.set(0)
  }
  return { style: { rotateX, rotateY, transformPerspective: 600 }, shine: background, handlers: { onPointerMove, onPointerLeave } }
}

function MiniCard({ card, index, onOpen }: { card: Card; index: number; onOpen: () => void }) {
  const tilt = useTilt(18)
  return (
    <motion.button
      type="button"
      layoutId={`card-${card.id}`}
      aria-label={`Open the ${card.label.toLowerCase()} card`}
      onClick={onOpen}
      variants={FAN[index]}
      whileHover={{ y: "-24%", scale: 1.08, zIndex: 10 }}
      whileTap={{ scale: 0.94 }}
      transition={SPRING}
      // Corners and shadow go through style so the layout animation keeps them true as the card grows.
      style={{ ...tilt.style, borderRadius: 5, backgroundColor: card.color, boxShadow: "0 1px 2px rgb(0 0 0 / 0.18)", zIndex: STACK[index] }}
      className="absolute bottom-0 left-[calc(50%-0.2em)] h-[0.6em] w-[0.4em] origin-center cursor-pointer [-webkit-tap-highlight-color:transparent] after:absolute after:-inset-[6px]"
      {...tilt.handlers}
    >
      <motion.span aria-hidden className="absolute inset-0 rounded-[inherit]" style={{ background: tilt.shine }} />
    </motion.button>
  )
}

function OpenCard({ card }: { card: Card }) {
  const tilt = useTilt(4)
  return (
    <Dialog.Content asChild forceMount aria-describedby={undefined}>
      <motion.div
        layoutId={`card-${card.id}`}
        transition={SPRING}
        style={{ ...tilt.style, transformPerspective: 1600, borderRadius: 28, backgroundColor: card.color, boxShadow: "0 30px 80px -20px rgb(0 0 0 / 0.6)", zIndex: 51 }}
        className="fixed inset-0 m-auto h-[min(80dvh,42rem)] w-[min(90vw,60rem)] outline-none"
        {...tilt.handlers}
      >
        <Dialog.Title className="sr-only">{card.label} card</Dialog.Title>
        <motion.div aria-hidden className="absolute inset-0 rounded-[inherit]" style={{ background: tilt.shine }} />
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
          <Dialog.Close
            aria-label="Close"
            className="press absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-black/15 text-white/90 transition-colors hover:bg-black/25"
          >
            <X className="size-5" strokeWidth={2} aria-hidden />
          </Dialog.Close>
        </motion.div>
      </motion.div>
    </Dialog.Content>
  )
}

/** Three small cards that stand in front of the name. Each opens to fill most of the screen over a dark overlay. */
function Cards() {
  const [open, setOpen] = useState<Card["id"] | null>(null)
  const card = CARDS.find((c) => c.id === open)

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={card !== undefined} onOpenChange={(value) => !value && setOpen(null)}>
        <motion.span
          initial="rest"
          animate="rest"
          whileHover="open"
          className="relative -top-[0.02em] mr-[0.3em] inline-block h-[0.74em] w-[1.1em] align-baseline"
        >
          {CARDS.map((c, index) =>
            c.id === open ? null : <MiniCard key={c.id} card={c} index={index} onOpen={() => setOpen(c.id)} />
          )}
        </motion.span>
        <AnimatePresence>
          {card && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                  className="fixed inset-0 z-50 bg-black/80"
                />
              </Dialog.Overlay>
              <OpenCard key={card.id} card={card} />
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </MotionConfig>
  )
}

/** The name, with the three cards in front of it. Set at the display size unless className says otherwise. */
export function NameWithCards({ name, className }: { name: string; className?: string }) {
  const [first, ...rest] = name.split(" ")
  return (
    // The heading reads as just the name. The cards sit in the first word's no-wrap span so they never end up on a
    // line of their own.
    <h1 aria-label={name} className={className ?? "text-display"}>
      <span className="whitespace-nowrap">
        <Cards />
        {first}
      </span>
      {rest.length > 0 && ` ${rest.join(" ")}`}
    </h1>
  )
}
