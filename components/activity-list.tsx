import { formatDistanceToNow } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, TrendingUp, Heart } from "lucide-react"
import {
  formatDistance,
  formatDuration,
  formatPace,
  getActivityIcon,
  type StravaActivity,
} from "@/lib/strava"

interface ActivityListProps {
  activities: StravaActivity[]
}

export function ActivityList({ activities }: ActivityListProps) {
  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <Card key={activity.id} className="overflow-hidden border-0 bg-card/50 py-0 shadow-none transition-all hover:bg-card hover:shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-lg">
                  {getActivityIcon(activity.type)}
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{activity.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(activity.start_date_local), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {activity.type}
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-muted-foreground" />
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Distance</p>
                  <p className="font-semibold text-foreground">
                    {formatDistance(activity.distance)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-3.5 text-muted-foreground" />
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Duration</p>
                  <p className="font-semibold text-foreground">
                    {formatDuration(activity.moving_time)}
                  </p>
                </div>
              </div>
              {(activity.type === "Run" || activity.type === "Walk") && (
                <div className="flex items-center gap-2">
                  <span className="size-3.5 text-center text-[10px] font-bold text-muted-foreground">/km</span>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Pace</p>
                    <p className="font-semibold text-foreground">
                      {formatPace(activity.average_speed)}
                    </p>
                  </div>
                </div>
              )}
              {activity.total_elevation_gain > 0 && (
                <div className="flex items-center gap-2">
                  <TrendingUp className="size-3.5 text-muted-foreground" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Elevation</p>
                    <p className="font-semibold text-foreground">
                      {activity.total_elevation_gain.toFixed(0)} m
                    </p>
                  </div>
                </div>
              )}
            </div>

            {activity.average_heartrate && (
              <div className="mt-3 flex items-center gap-4 border-t border-border/50 pt-3">
                <div className="flex items-center gap-1.5">
                  <Heart className="size-3.5 fill-red-500 text-red-500" />
                  <span className="text-sm text-muted-foreground">
                    {Math.round(activity.average_heartrate)} bpm avg
                  </span>
                </div>
                {activity.max_heartrate && (
                  <span className="text-sm text-muted-foreground">
                    {Math.round(activity.max_heartrate)} bpm max
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
