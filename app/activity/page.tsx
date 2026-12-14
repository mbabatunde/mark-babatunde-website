import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import { formatRelative } from "@/lib/dates"
import { BrandIcon } from "@/components/brand-icon"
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

export const metadata: Metadata = pageMetadata({
  title: "Activity",
  description: "Running, cycling, and workout activities from Strava.",
  path: "/activity",
})

const ERRORS: Record<string, string> = {
  token_error: "Couldn’t connect to Strava. Please try again.",
  config_error: "Strava isn’t configured properly.",
  db_insert_error: "Couldn’t save the Strava connection.",
  db_update_error: "Couldn’t update the Strava connection.",
  state_mismatch: "That Strava sign-in didn’t start here. Please try again.",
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
    <PageWrapper title="Activity" description="Running, cycling, and workouts, from Strava.">
      <Sections>
        {params.error ? (
          <p role="alert" className="rounded-xl border border-border p-4 text-sm text-destructive-foreground">
            {ERRORS[params.error] ?? "Something went wrong connecting to Strava."}
          </p>
        ) : params.success ? (
          <p role="status" className="rounded-xl border border-border p-4 text-sm">
            Connected to Strava.
          </p>
        ) : null}

        {!isConnected ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <BrandIcon brand="Strava" colored className="mx-auto mb-3 size-7" />
            <p className="font-medium">Connect Strava</p>
            <p className="mt-1 text-sm text-muted-foreground">Link an account to show activities here.</p>
            {/* A full page load: this starts an OAuth redirect, so it must not be prefetched. */}
            {/* eslint-disable-next-line react-doctor/nextjs-no-a-element */}
            <a
              href="/api/strava/auth"
              className="press mt-6 inline-flex min-h-9 items-center gap-2 rounded-full pointer-coarse:min-h-11 bg-foreground px-4 py-1.5 text-sm font-medium text-background"
            >
              <BrandIcon brand="Strava" colored className="size-3.5" />
              Connect with Strava
            </a>
          </div>
        ) : (
          <>
            {totals.length > 0 && (
              <Section title={String(new Date().getFullYear())}>
                <Rows>
                  {totals.map(({ label, totals }) => (
                    <Row
                      key={label}
                      title={label}
                      description={`${totals.count} ${totals.count === 1 ? "activity" : "activities"}, ${formatDuration(totals.moving_time)}`}
                      meta={formatDistance(totals.distance)}
                    />
                  ))}
                </Rows>
              </Section>
            )}
            <Section title="Recent">
              {activities.length > 0 ? (
                <Rows>
                  {activities.map((activity) => (
                    <Row
                      key={activity.id}
                      title={activity.name}
                      description={details(activity)}
                      meta={formatRelative(activity.start_date)}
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
