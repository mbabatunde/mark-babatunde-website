import type { Metadata } from "next"
import { formatDistanceToNow } from "date-fns"
import { PageWrapper } from "@/components/page-wrapper"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import {
  formatDistance,
  formatDuration,
  formatPace,
  getActivities,
  getAthleteStats,
  getValidAccessToken,
  type StravaActivity,
} from "@/lib/strava"

export const metadata: Metadata = {
  title: "Activity",
  description: "Running, cycling, and workout activities from Strava.",
}

const ERRORS: Record<string, string> = {
  token_error: "Couldn't connect to Strava. Please try again.",
  config_error: "Strava isn't configured properly.",
  db_insert_error: "Couldn't save the Strava connection.",
  db_update_error: "Couldn't update the Strava connection.",
}

function details(activity: StravaActivity) {
  const parts = [formatDistance(activity.distance), formatDuration(activity.moving_time)]
  if (activity.type === "Run" || activity.type === "Walk") parts.push(`${formatPace(activity.average_speed)} /km`)
  if (activity.total_elevation_gain > 0) parts.push(`${activity.total_elevation_gain.toFixed(0)} m up`)
  return parts.join(" · ")
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>
}) {
  const [params, accessToken] = await Promise.all([searchParams, getValidAccessToken()])
  const isConnected = !!accessToken

  const [activities, stats] = await Promise.all([
    isConnected ? getActivities(20) : Promise.resolve([]),
    isConnected ? getAthleteStats() : Promise.resolve(null),
  ])

  const totals = stats
    ? [
        { label: "Running", totals: stats.ytd_run_totals },
        { label: "Cycling", totals: stats.ytd_ride_totals },
      ]
    : []

  return (
    <PageWrapper title="Activity">
      <Sections>
        <Section>
          {params.error ? (
            <p role="alert" className="text-destructive-foreground">
              {ERRORS[params.error] ?? `Something went wrong: ${params.error}`}
            </p>
          ) : params.success ? (
            <p role="status">Connected to Strava.</p>
          ) : (
            <Note>Running, cycling, and workouts, from Strava.</Note>
          )}
        </Section>

        {!isConnected ? (
          <Section title="Strava">
            <Rows>
              {/* A full page load: this starts an OAuth redirect, so it must not be prefetched. */}
              <li>
                {/* eslint-disable-next-line react-doctor/nextjs-no-a-element */}
                <a href="/api/strava/auth" className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-[3px]">
                  <span>
                    <span className="row-link">Connect Strava</span>
                    <span className="text-muted-foreground"> to show activities here</span>
                  </span>
                  <span className="text-muted-foreground">→</span>
                </a>
              </li>
            </Rows>
          </Section>
        ) : (
          <>
            {totals.length > 0 && (
              <Section title={String(new Date().getFullYear())}>
                <Rows>
                  {totals.map(({ label, totals }) => (
                    <Row
                      key={label}
                      title={label}
                      description={`${totals.count} activities, ${formatDuration(totals.moving_time)}`}
                      meta={formatDistance(totals.distance)}
                    />
                  ))}
                </Rows>
              </Section>
            )}
            <Section title="Recent">
              {activities.length > 0 ? (
                <Rows className="space-y-3 sm:space-y-3">
                  {activities.map((activity) => (
                    <Row
                      key={activity.id}
                      title={activity.name}
                      description={details(activity)}
                      meta={formatDistanceToNow(new Date(activity.start_date_local), { addSuffix: true })}
                      wrap
                    />
                  ))}
                </Rows>
              ) : (
                <Note>Strava activities will show up here.</Note>
              )}
            </Section>
          </>
        )}
      </Sections>
    </PageWrapper>
  )
}
