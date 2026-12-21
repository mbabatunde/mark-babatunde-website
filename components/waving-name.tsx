"use client"

import { useRef } from "react"

/* The hand swings from the wrist like a real wave: evenly spaced swings,
   each easing in and out at its turn, that shrink steadily as it settles. */
const SWING = "cubic-bezier(0.45, 0, 0.55, 1)"
const HAND: Keyframe[] = [0, 16, -10, 14, -8, 10, -4, 0].map((deg, i, all) => ({
  offset: i / (all.length - 1),
  transform: `rotate(${deg}deg)`,
  easing: SWING,
}))
const HAND_MS = 1800

/** The name with a hand that waves when tapped; the name itself stays still. Set at the display size unless className says otherwise. */
export function WavingName({ name, className }: { name: string; className?: string }) {
  const hand = useRef<HTMLSpanElement>(null)

  function wave() {
    const el = hand.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // A second tap carries on from the hand's current angle instead of snapping back.
    const now = el.getAnimations().length > 0 ? getComputedStyle(el).transform : "none"
    el.getAnimations().forEach((a) => a.cancel())
    el.animate(now === "none" ? HAND : [{ ...HAND[0], transform: now }, ...HAND.slice(1)], { duration: HAND_MS })
  }

  const [first, ...rest] = name.split(" ")
  return (
    // The heading reads as just the name. The hand sits in the first word's no-wrap span so it never ends up on a
    // line of its own.
    <h1 aria-label={name} className={className ?? "mt-2 text-display font-semibold sm:mt-5 lg:mt-8 short:mt-5"}>
      <span className="whitespace-nowrap">
        <Hand ref={hand} onWave={wave} />
        {first}
      </span>
      {rest.length > 0 && ` ${rest.join(" ")}`}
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
      // The ::after widens the tap area. The press is the site's own (.press), so it
      // matches every other control and stays still under reduced motion.
      className="relative -top-[0.075em] mr-[0.28em] inline-block press cursor-pointer leading-[inherit] select-none after:absolute after:-inset-[13px] [-webkit-tap-highlight-color:transparent]"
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
