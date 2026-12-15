"use client"

import { Fragment, useRef } from "react"

/* The hand swings from the wrist like a real wave: evenly spaced swings,
   each easing in and out at its turn, that shrink steadily as it settles. */
const SWING = "cubic-bezier(0.45, 0, 0.55, 1)"
const HAND: Keyframe[] = [0, 16, -10, 14, -8, 10, -4, 0].map((deg, i, all) => ({
  offset: i / (all.length - 1),
  transform: `rotate(${deg}deg)`,
  easing: SWING,
}))
const HAND_MS = 1800

/* The letters ripple: each makes the same smooth rise and fall, a sine-like
   curve both ways, and the ripple runs along the name at one steady speed. */
const SINE = "cubic-bezier(0.37, 0, 0.63, 1)"
const HOP: Keyframe[] = [
  { transform: "translateY(0)", easing: SINE },
  { transform: "translateY(-0.15em)", easing: SINE },
  { transform: "translateY(0)" },
]
const HOP_MS = 520
/** When the ripple leaves the first letter, just after the hand starts to swing. */
const RIPPLE_START_MS = 100
/** How long the ripple takes to travel from the first letter to the last. */
const RIPPLE_MS = 460

/** The name with a hand that waves when tapped. Set at the display size unless className says otherwise. */
export function WavingName({ name, className }: { name: string; className?: string }) {
  const letters = useRef<HTMLSpanElement[]>([])
  const hand = useRef<HTMLSpanElement>(null)

  function wave() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const hop = letters.current.filter(Boolean)
    const hand_ = hand.current

    // Reads first, in one batch: the hand's current angle (so a second tap
    // carries on from it) and each letter's width, to space the ripple by
    // distance along the text rather than by letter count. Wide and narrow
    // letters then pass at the same speed, even if the name wraps.
    const handNow = hand_ && hand_.getAnimations().length > 0 ? getComputedStyle(hand_).transform : "none"
    const widths = hop.map((letter) => letter.getBoundingClientRect().width)
    const gap = widths.reduce((sum, w) => sum + w, 0) / Math.max(widths.length, 1) // a space ≈ an average letter
    const along: number[] = []
    let x = 0
    hop.forEach((letter, i) => {
      along.push(x)
      x += widths[i] + (letter.dataset.wordEnd ? gap : 0)
    })
    const length = Math.max(x - widths[widths.length - 1], 1)

    // Then the writes. Every letter and the hand get their own layer together,
    // so they all render the same way while they move, and lose it together.
    const moving = [...hop, ...(hand_ ? [hand_] : [])]
    moving.forEach((el) => (el.style.willChange = "transform"))

    const animations: Animation[] = []
    if (hand_) {
      hand_.getAnimations().forEach((a) => a.cancel())
      const frames = handNow === "none" ? HAND : [{ ...HAND[0], transform: handNow }, ...HAND.slice(1)]
      animations.push(hand_.animate(frames, { duration: HAND_MS }))
    }
    // Added to whatever is already moving: a second tap sends a new ripple
    // through the first instead of stopping or snapping any letter.
    hop.forEach((letter, i) => {
      const delay = RIPPLE_START_MS + (along[i] / length) * RIPPLE_MS
      animations.push(letter.animate(HOP, { duration: HOP_MS, delay, composite: "add" }))
    })

    Promise.all(animations.map((a) => a.finished))
      .then(() => {
        if (moving.every((el) => el.getAnimations().length === 0)) moving.forEach((el) => (el.style.willChange = ""))
      })
      .catch(() => {}) // a newer tap cancelled the hand; that wave tidies up instead
  }

  const words = name.split(" ")
  let index = 0
  return (
    // The heading's name is the plain text, so screen readers don't spell it
    // letter by letter. The hand sits in the first word's no-wrap span so it
    // never ends up on a line of its own.
    <h1 aria-label={name} className={className ?? "mt-2 text-display font-semibold sm:mt-5 lg:mt-8 short:mt-5"}>
      {words.map((word, w) => (
        <Fragment key={word}>
          {w > 0 && " "}
          <span className="whitespace-nowrap">
            {w === 0 && <Hand ref={hand} onWave={wave} />}
            {[...word].map((char, c) => {
              const i = index++
              return (
                <span
                  key={i}
                  aria-hidden
                  data-word-end={c === word.length - 1 && w < words.length - 1 ? "true" : undefined}
                  ref={(el) => {
                    if (el) letters.current[i] = el
                  }}
                  className="inline-block"
                >
                  {char}
                </span>
              )
            })}
          </span>
        </Fragment>
      ))}
    </h1>
  )
}

function Hand({
  ref,
  onWave,
}: {
  ref: React.Ref<HTMLSpanElement>
  onWave: () => void
}) {
  return (
    <button
      type="button"
      onClick={onWave}
      aria-label="Wave hello"
      // The emoji's drawing runs taller than the letters, so it is set at 0.8em:
      // the same height as the name, from the top of its capitals to its line.
      // The ::after widens the tap area.
      className="relative -top-[0.075em] mr-[0.28em] inline-block cursor-pointer leading-[inherit] select-none transition-[scale] duration-150 ease-out after:absolute after:-inset-[13px] active:scale-[0.94] [-webkit-tap-highlight-color:transparent]"
    >
      <span
        ref={ref}
        aria-hidden
        className="inline-block origin-[70%_80%] text-[0.8em]"
      >
        👋🏾
      </span>
    </button>
  )
}
