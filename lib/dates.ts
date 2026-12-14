// Dates through Intl rather than hard-coded patterns. They're formatted in
// UTC: the stored values are calendar dates, and UTC keeps the server and the
// browser on the same day, so hydrated text always matches.
const formatters = {
  /** Apr 23, 2026 */
  medium: { month: "short", day: "numeric", year: "numeric" },
  /** April 23, 2026 */
  long: { month: "long", day: "numeric", year: "numeric" },
  /** Apr 23 */
  dayMonth: { month: "short", day: "numeric" },
  /** Apr 2026 */
  monthYear: { month: "short", year: "numeric" },
  /** April 2026 */
  longMonthYear: { month: "long", year: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>

export type DateStyle = keyof typeof formatters

const cache = new Map<DateStyle, Intl.DateTimeFormat>()

export function formatDate(value: string | Date, style: DateStyle = "medium") {
  let formatter = cache.get(style)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", { ...formatters[style], timeZone: "UTC" })
    cache.set(style, formatter)
  }
  return formatter.format(typeof value === "string" ? new Date(value) : value)
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
]

const relative = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" })

/** "3 days ago", "yesterday", "now". */
export function formatRelative(value: string | Date, now = Date.now()) {
  const seconds = ((typeof value === "string" ? new Date(value) : value).getTime() - now) / 1000
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit)
  }
  return relative.format(0, "minute")
}

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" })

export interface MonthGroup<T> {
  /** "2026-04", unique within the year. */
  key: string
  /** "April" */
  label: string
  items: T[]
}

/**
 * Newest first, by year and then by month: [{ year: 2026, months: [{ label:
 * "December", items }, …] }, …]. Items on the same day keep their order.
 */
export function groupByYearMonth<T>(items: T[], dateOf: (item: T) => string) {
  const sorted = [...items].sort((a, b) => new Date(dateOf(b)).getTime() - new Date(dateOf(a)).getTime())
  const years: { year: number; months: MonthGroup<T>[] }[] = []
  for (const item of sorted) {
    const date = new Date(dateOf(item))
    const year = date.getUTCFullYear()
    const key = `${year}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
    let group = years.at(-1)
    if (group?.year !== year) years.push((group = { year, months: [] }))
    let month = group.months.at(-1)
    if (month?.key !== key) group.months.push((month = { key, label: monthName.format(date), items: [] }))
    month.items.push(item)
  }
  return years
}
