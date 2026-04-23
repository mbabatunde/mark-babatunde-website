import { formatDistanceToNow } from "date-fns"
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
    <ul className="space-y-3">
      {activities.map((activity) => (
        <li
          key={activity.id}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getActivityIcon(activity.type)}</span>
              <div>
                <h3 className="font-medium text-foreground">{activity.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(activity.start_date_local), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {activity.type}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Distance</p>
              <p className="font-medium text-foreground">
                {formatDistance(activity.distance)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="font-medium text-foreground">
                {formatDuration(activity.moving_time)}
              </p>
            </div>
            {(activity.type === "Run" || activity.type === "Walk") && (
              <div>
                <p className="text-xs text-muted-foreground">Pace</p>
                <p className="font-medium text-foreground">
                  {formatPace(activity.average_speed)}
                </p>
              </div>
            )}
            {activity.total_elevation_gain > 0 && (
              <div>
                <p className="text-xs text-muted-foreground">Elevation</p>
                <p className="font-medium text-foreground">
                  {activity.total_elevation_gain.toFixed(0)} m
                </p>
              </div>
            )}
          </div>

          {activity.average_heartrate && (
            <div className="mt-3 flex items-center gap-4 border-t border-border pt-3">
              <div className="flex items-center gap-1">
                <span className="text-sm text-red-500">♥</span>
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
        </li>
      ))}
    </ul>
  )
}
