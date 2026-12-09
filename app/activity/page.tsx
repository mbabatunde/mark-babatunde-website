import { PageHero } from "@/components/hero"
import { IMAGES } from "@/lib/imagery"
import { PageWrapper } from "@/components/page-wrapper"
import { ActivityList } from "@/components/activity-list"
import { ActivityStats } from "@/components/activity-stats"
import { StravaConnect } from "@/components/strava-connect"
import { getActivities, getAthleteStats, getValidAccessToken } from "@/lib/strava"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Activity } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Activity",
  description: "Running, cycling, and workout activities from Strava.",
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

  return (
    <PageWrapper hero={<PageHero image={IMAGES.shutterDial} eyebrow="Running, cycling, and workout activities from Strava" title="Activity" />}>
      {(params.error || params.success) && (
        <div className="mb-10">
        {params.error && (
          <div className="rounded-md border border-destructive/40 p-3 text-sm text-destructive-foreground">
            {params.error === "token_error" && "Failed to connect to Strava. Please try again."}
            {params.error === "config_error" && "Strava is not configured properly."}
            {params.error === "db_insert_error" && "Failed to save Strava connection."}
            {params.error === "db_update_error" && "Failed to update Strava connection."}
            {!["token_error", "config_error", "db_insert_error", "db_update_error"].includes(params.error) && `Error: ${params.error}`}
          </div>
        )}
        {params.success && (
          <div className="rounded-md border border-border p-3 text-sm">
            Successfully connected to Strava!
          </div>
        )}
        </div>
      )}

      {!isConnected ? (
        <StravaConnect />
      ) : (
        <>
          {stats && <ActivityStats stats={stats} />}
          
          {activities.length > 0 ? (
            <section aria-labelledby="recent-activities-heading">
              <div className="section-heading">
                <h2 id="recent-activities-heading">Recent activities</h2>
              </div>
              <ActivityList activities={activities} />
            </section>
          ) : (
            <Empty className="border border-dashed">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Activity aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No activities yet</EmptyTitle>
                <EmptyDescription>Strava activities will show up here.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </>
      )}
    </PageWrapper>
  )
}
