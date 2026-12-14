import fs from "fs"
import path from "path"

/** A calendar day, written "YYYY-MM-DD". */
export type CalendarDate = `${number}-${number}-${number}`

/** "Mr. Morale & The Big Steppers" → "mr-morale-and-the-big-steppers" */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/\$/g, "s")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/**
 * Catches typos in a content file when the site builds, rather than on the
 * live site: two entries with the same address, a rating off the 0–5 scale,
 * a date that isn't a real day, or a cover that isn't in public/.
 */
export function checkEntries<
  T extends { slug: string; title: string; rating?: number; cover?: string } & Record<string, unknown>,
>(file: string, entries: T[]): T[] {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const entry of entries) {
    const name = `"${entry.title}"`
    if (seen.has(entry.slug)) problems.push(`${name}: another entry already uses the address "${entry.slug}"`)
    seen.add(entry.slug)
    if (entry.rating !== undefined && !(entry.rating >= 0 && entry.rating <= 5))
      problems.push(`${name}: rating ${entry.rating} must be between 0 and 5`)
    for (const [key, value] of Object.entries(entry)) {
      if (key.endsWith("On") && typeof value === "string" && Number.isNaN(Date.parse(`${value}T00:00:00Z`)))
        problems.push(`${name}: ${key} "${value}" is not a date like 2026-04-24`)
    }
    if (entry.cover && !entry.cover.startsWith("http") && !fs.existsSync(path.join(process.cwd(), "public", entry.cover)))
      problems.push(`${name}: no file at public${entry.cover}`)
  }
  if (problems.length > 0) throw new Error(`${file} has problems:\n- ${problems.join("\n- ")}`)
  return entries
}
