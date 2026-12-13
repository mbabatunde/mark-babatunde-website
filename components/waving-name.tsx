"use client";

import { Fragment, useRef } from "react";

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/* The hand swings from the wrist like a real wave: evenly spaced swings,
   each easing in and out at its turn, that shrink as the hand settles. */
const SWING = "cubic-bezier(0.45, 0, 0.55, 1)";
const HAND: Keyframe[] = [
  [0, 0],
  [0.15, 14],
  [0.3, -8],
  [0.45, 10],
  [0.6, -5],
  [0.74, 5],
  [0.87, -2],
  [1, 0],
].map(([offset, deg]) => ({ offset, transform: `rotate(${deg}deg)`, easing: SWING }));
const HAND_MS = 1800;
// The letters hop one after another, starting as the first swing peaks.
const HOP: Keyframe[] = [
  { transform: "translateY(0)", easing: EASE },
  {
    transform: "translateY(-0.16em)",
    easing: "cubic-bezier(0.55, 0, 0.45, 1)",
  },
  { transform: "translateY(0)" },
];
const HOP_MS = 500;
const HOP_DELAY_MS = 120;
const HOP_STAGGER_MS = 36;

/**
 * Plays keyframes on an element, starting from wherever it is now. Pressed
 * again mid-wave, the hand and letters carry on from their current pose
 * instead of snapping back to rest. Holds that pose through any delay.
 */
function play(el: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  const running = el.getAnimations();
  const now = running.length > 0 ? getComputedStyle(el).transform : "none";
  running.forEach((animation) => animation.cancel());
  const frames = now === "none" ? keyframes : [{ ...keyframes[0], transform: now }, ...keyframes.slice(1)];
  el.animate(frames, { ...options, fill: "backwards" });
}

export function WavingName({ name }: { name: string }) {
  const letters = useRef<HTMLSpanElement[]>([]);
  const hand = useRef<HTMLSpanElement>(null);

  function wave() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (hand.current) play(hand.current, HAND, { duration: HAND_MS });
    letters.current.forEach((letter, i) => {
      play(letter, HOP, { duration: HOP_MS, delay: HOP_DELAY_MS + i * HOP_STAGGER_MS });
    });
  }

  const words = name.split(" ");
  let index = 0;
  return (
    // The heading's name is the plain text, so screen readers don't spell it
    // letter by letter. The hand sits in the first word's no-wrap span so it
    // never ends up on a line of its own.
    <h1 aria-label={name} className="mt-5 text-display font-semibold">
      {words.map((word, w) => (
        <Fragment key={word}>
          {w > 0 && " "}
          <span className="whitespace-nowrap">
            {w === 0 && <Hand ref={hand} onWave={wave} />}
            {[...word].map((char) => {
              const i = index++;
              return (
                <span
                  key={i}
                  aria-hidden
                  ref={(el) => {
                    if (el) letters.current[i] = el;
                  }}
                  className="inline-block"
                >
                  {char}
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}

function Hand({
  ref,
  onWave,
}: {
  ref: React.Ref<HTMLSpanElement>;
  onWave: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onWave}
      aria-label="Wave hello"
      // The emoji is set at the heading's own size, nudged 0.06em down so it is
      // centred on the capitals. The ::after widens the tap area a little.
      className="relative top-[0.06em] mr-[0.32em] inline-block cursor-pointer leading-[inherit] select-none transition-[scale] duration-150 ease-out after:absolute after:-inset-1 active:scale-[0.94] [-webkit-tap-highlight-color:transparent]"
    >
      <span
        ref={ref}
        aria-hidden
        className="inline-block origin-[70%_80%]"
      >
        👋🏾
      </span>
    </button>
  );
}
