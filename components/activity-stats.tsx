import { formatDistance, formatDuration } from "@/lib/strava"

interface Totals {
  count: number
  distance: number
  moving_time: number
  elapsed_time: number
  elevation_gain: number
}

interface AthleteStats {
  ytd_run_totals: Totals
  ytd_ride_totals: Totals
}

function TotalsRow({ label, totals }: { label: string; totals: Totals }) {
  const cells = [
    ["Activities", String(totals.count)],
    ["Distance", formatDistance(totals.distance)],
    ["Time", formatDuration(totals.moving_time)],
    ["Elevation", `${totals.elevation_gain.toFixed(0)} m`],
  ]
  return (
    <div className="py-4 first:pt-1">
      <h3 className="text-[0.9375rem] font-medium">{label}</h3>
      <dl className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cells.map(([term, value]) => (
          <div key={term}>
            <dt className="meta">{term}</dt>
            <dd className="text-sm font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function ActivityStats({ stats }: { stats: AthleteStats }) {
  return (
    <section aria-labelledby="this-year-heading" className="mb-14">
      <div className="section-heading">
        <h2 id="this-year-heading">This year</h2>
        <span className="meta-mono">{new Date().getFullYear()}</span>
      </div>
      <div className="divide-y divide-border">
        <TotalsRow label="Running" totals={stats.ytd_run_totals} />
        <TotalsRow label="Cycling" totals={stats.ytd_ride_totals} />
      </div>
    </section>
  )
}
