"use client";

import { Fragment, useRef } from "react";

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/* The hand swings from the wrist like a real wave: three swings that each
   ease in and out at the turn and get smaller as they settle. */
const SWING = "cubic-bezier(0.45, 0, 0.55, 1)";
const HAND: Keyframe[] = [
  [0, 0],
  [0.12, 14],
  [0.26, -6],
  [0.4, 12],
  [0.54, -4],
  [0.68, 8],
  [0.84, -1],
  [1, 0],
].map(([offset, deg]) => ({ offset, transform: `rotate(${deg}deg)`, easing: SWING }));
const HOP: Keyframe[] = [
  { transform: "translateY(0)", easing: EASE },
  {
    transform: "translateY(-0.16em)",
    easing: "cubic-bezier(0.55, 0, 0.45, 1)",
  },
  { transform: "translateY(0)" },
];

export function WavingName({ name }: { name: string }) {
  const letters = useRef<HTMLSpanElement[]>([]);
  const hand = useRef<HTMLSpanElement>(null);

  function wave() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Starting again mid-wave restarts from rest rather than stacking.
    hand.current?.getAnimations().forEach((a) => a.cancel());
    hand.current?.animate(HAND, { duration: 1300 });
    letters.current.forEach((letter, i) => {
      letter.getAnimations().forEach((a) => a.cancel());
      letter.animate(HOP, { duration: 420, delay: 120 + i * 38 });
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
