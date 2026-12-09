import { formatDistanceToNow } from "date-fns"
import { formatDistance, formatDuration, formatPace, type StravaActivity } from "@/lib/strava"

function details(activity: StravaActivity) {
  const parts = [formatDistance(activity.distance), formatDuration(activity.moving_time)]
  if (activity.type === "Run" || activity.type === "Walk") parts.push(`${formatPace(activity.average_speed)} /km`)
  if (activity.total_elevation_gain > 0) parts.push(`${activity.total_elevation_gain.toFixed(0)} m up`)
  if (activity.average_heartrate) parts.push(`${Math.round(activity.average_heartrate)} bpm avg`)
  return parts
}

export function ActivityList({ activities }: { activities: StravaActivity[] }) {
  return (
    <ul className="divide-y divide-border">
      {activities.map((activity) => (
        <li key={activity.id} className="py-4 first:pt-1">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="truncate text-[0.9375rem] font-medium">{activity.name}</h3>
            <span className="meta shrink-0">{activity.type}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {details(activity).join(" · ")}
          </p>
          <time dateTime={activity.start_date_local} className="meta mt-1 block">
            {formatDistanceToNow(new Date(activity.start_date_local), { addSuffix: true })}
          </time>
        </li>
      ))}
    </ul>
  )
}
