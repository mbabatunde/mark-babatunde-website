/**
 * Small animated marks for the home page's Lately rows, drawn with spans and
 * CSS (see .eq and .book in globals.css): no JavaScript, and still for anyone
 * who asks for less motion. Both are decoration; the row's text says it all.
 */

/** Four bars bouncing like a volume meter: something is playing. */
export function EqualizerIcon() {
  return (
    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center text-muted-foreground">
      <span className="eq">
        <span />
        <span />
        <span />
        <span />
      </span>
    </span>
  )
}

// The right-hand page of the open book outline below. Mirrored across the
// spine (x = 12) it is exactly the left-hand page.
const RIGHT_PAGE = "M12 7a4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3z"

/**
 * An open book with blank pages, its pages turning over one after another:
 * each sheet folds across the spine from right to left.
 */
export function ReadingIcon() {
  return (
    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center text-muted-foreground">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        {/* The open book, as in the site's other line icons. */}
        <path d="M12 7v14" />
        <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
        {/* Two sheets turning in turn, filled so each passes over the book. */}
        <path d={RIGHT_PAGE} className="page-turn" />
        <path d={RIGHT_PAGE} className="page-turn page-turn-2" />
      </svg>
    </span>
  )
}
