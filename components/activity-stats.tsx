import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-lg font-semibold">This Year</h2>
        <Badge variant="secondary">{new Date().getFullYear()}</Badge>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Running Stats */}
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-orange-500/10 to-orange-500/5 py-0 shadow-none">
          <CardHeader className="pb-2 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🏃</span>
              <CardTitle className="text-base">Running</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Activities</p>
                <p className="text-xl font-bold text-foreground">{ytdRun.count}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Distance</p>
                <p className="text-xl font-bold text-foreground">{formatDistance(ytdRun.distance)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Time</p>
                <p className="text-xl font-bold text-foreground">{formatDuration(ytdRun.moving_time)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Elevation</p>
                <p className="text-xl font-bold text-foreground">{ytdRun.elevation_gain.toFixed(0)} m</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cycling Stats */}
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-blue-500/10 to-blue-500/5 py-0 shadow-none">
          <CardHeader className="pb-2 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🚴</span>
              <CardTitle className="text-base">Cycling</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Activities</p>
                <p className="text-xl font-bold text-foreground">{ytdRide.count}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Distance</p>
                <p className="text-xl font-bold text-foreground">{formatDistance(ytdRide.distance)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Time</p>
                <p className="text-xl font-bold text-foreground">{formatDuration(ytdRide.moving_time)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Elevation</p>
                <p className="text-xl font-bold text-foreground">{ytdRide.elevation_gain.toFixed(0)} m</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
