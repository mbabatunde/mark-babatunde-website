import { formatDistance, formatDuration } from "@/lib/strava"

interface AthleteStats {
  recent_run_totals: {
    count: number
    distance: number
    moving_time: number
    elapsed_time: number
    elevation_gain: number
  }
  ytd_run_totals: {
    count: number
    distance: number
    moving_time: number
    elapsed_time: number
    elevation_gain: number
  }
  all_run_totals: {
    count: number
    distance: number
    moving_time: number
    elapsed_time: number
    elevation_gain: number
  }
  recent_ride_totals: {
    count: number
    distance: number
    moving_time: number
    elapsed_time: number
    elevation_gain: number
  }
  ytd_ride_totals: {
    count: number
    distance: number
    moving_time: number
    elapsed_time: number
    elevation_gain: number
  }
}

interface ActivityStatsProps {
  stats: AthleteStats
}

export function ActivityStats({ stats }: ActivityStatsProps) {
  const ytdRun = stats.ytd_run_totals
  const ytdRide = stats.ytd_ride_totals

  return (
    <section className="mb-8">
      <h2 className="mb-4 text-lg font-medium text-foreground">
        This Year
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Running Stats */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-xl">🏃</span>
            <h3 className="font-medium text-foreground">Running</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Activities</p>
              <p className="text-lg font-semibold text-foreground">
                {ytdRun.count}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Distance</p>
              <p className="text-lg font-semibold text-foreground">
                {formatDistance(ytdRun.distance)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Time</p>
              <p className="text-lg font-semibold text-foreground">
                {formatDuration(ytdRun.moving_time)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Elevation</p>
              <p className="text-lg font-semibold text-foreground">
                {ytdRun.elevation_gain.toFixed(0)} m
              </p>
            </div>
          </div>
        </div>

        {/* Cycling Stats */}
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-xl">🚴</span>
            <h3 className="font-medium text-foreground">Cycling</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Activities</p>
              <p className="text-lg font-semibold text-foreground">
                {ytdRide.count}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Distance</p>
              <p className="text-lg font-semibold text-foreground">
                {formatDistance(ytdRide.distance)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Time</p>
              <p className="text-lg font-semibold text-foreground">
                {formatDuration(ytdRide.moving_time)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Elevation</p>
              <p className="text-lg font-semibold text-foreground">
                {ytdRide.elevation_gain.toFixed(0)} m
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
