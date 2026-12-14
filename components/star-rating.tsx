import { cn } from "@/lib/utils"

// Material Symbols' star (Apache 2.0).
const STAR = "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"

/**
 * A rating out of 5 as stars. Quarter steps fill part of a star (3.75 is
 * three and three quarters). Screen readers hear the number.
 */
export function StarRating({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("inline-flex items-center gap-0.5", className)}>
      {[0, 1, 2, 3, 4].map((i) => {
        const filled = Math.min(Math.max(rating - i, 0), 1)
        return (
          <span key={i} className="relative size-4 shrink-0">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="absolute inset-0 size-full fill-input">
              <path d={STAR} />
            </svg>
            {filled > 0 && (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="absolute inset-0 size-full fill-signal"
                style={{ clipPath: `inset(0 ${100 - filled * 100}% 0 0)` }}
              >
                <path d={STAR} />
              </svg>
            )}
          </span>
        )
      })}
    </span>
  )
}
