"use client"

import { Fragment, useRef } from "react"

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)"

/* The hand swings from the wrist like a real wave: evenly spaced swings,
   each easing in and out at its turn, that shrink as the hand settles. */
const SWING = "cubic-bezier(0.45, 0, 0.55, 1)"
const HAND: Keyframe[] = [
  [0, 0],
  [0.15, 14],
  [0.3, -8],
  [0.45, 10],
  [0.6, -5],
  [0.74, 5],
  [0.87, -2],
  [1, 0],
].map(([offset, deg]) => ({ offset, transform: `rotate(${deg}deg)`, easing: SWING }))
const HAND_MS = 1800
// The letters hop one after another, starting as the first swing peaks.
const HOP: Keyframe[] = [
  { transform: "translateY(0)", easing: EASE },
  {
    transform: "translateY(-0.16em)",
    easing: "cubic-bezier(0.55, 0, 0.45, 1)",
  },
  { transform: "translateY(0)" },
]
const HOP_MS = 500
const HOP_DELAY_MS = 120
const HOP_STAGGER_MS = 36

/**
 * Plays keyframes on an element, starting from wherever it is now. Pressed
 * again mid-wave, the hand and letters carry on from their current pose
 * instead of snapping back to rest. Holds that pose through any delay.
 */
function play(el: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  const running = el.getAnimations()
  const now = running.length > 0 ? getComputedStyle(el).transform : "none"
  running.forEach((animation) => animation.cancel())
  const frames = now === "none" ? keyframes : [{ ...keyframes[0], transform: now }, ...keyframes.slice(1)]
  // Its own layer while it moves, so a small hop glides in sub-pixel steps
  // instead of snapping a whole pixel at a time; dropped when it lands.
  el.style.willChange = "transform"
  const animation = el.animate(frames, { ...options, fill: "backwards" })
  animation.onfinish = animation.oncancel = () => {
    if (el.getAnimations().length === 0) el.style.willChange = ""
  }
}

/** The name with a hand that waves when tapped. Set at the display size unless className says otherwise. */
export function WavingName({ name, className }: { name: string; className?: string }) {
  const letters = useRef<HTMLSpanElement[]>([])
  const hand = useRef<HTMLSpanElement>(null)

  function wave() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (hand.current) play(hand.current, HAND, { duration: HAND_MS })
    letters.current.forEach((letter, i) => {
      play(letter, HOP, { duration: HOP_MS, delay: HOP_DELAY_MS + i * HOP_STAGGER_MS })
    })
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
            {[...word].map((char) => {
              const i = index++
              return (
                <span
                  key={i}
                  aria-hidden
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
