import { PageWrapper } from "@/components/page-wrapper"
import { ActivityList } from "@/components/activity-list"
import { ActivityStats } from "@/components/activity-stats"
import { StravaConnect } from "@/components/strava-connect"
import { getActivities, getAthleteStats, getValidAccessToken } from "@/lib/strava"
import { Card, CardContent } from "@/components/ui/card"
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
  const params = await searchParams
  const accessToken = await getValidAccessToken()
  const isConnected = !!accessToken

  const [activities, stats] = await Promise.all([
    isConnected ? getActivities(20) : Promise.resolve([]),
    isConnected ? getAthleteStats() : Promise.resolve(null),
  ])

  return (
    <PageWrapper>
      <header className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
            <Activity className="size-5 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
        </div>
        <p className="max-w-md text-muted-foreground">
          Running, cycling, and workout activities from Strava.
        </p>
        {params.error && (
          <div className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {params.error === "token_error" && "Failed to connect to Strava. Please try again."}
            {params.error === "config_error" && "Strava is not configured properly."}
            {params.error === "db_insert_error" && "Failed to save Strava connection."}
            {params.error === "db_update_error" && "Failed to update Strava connection."}
            {!["token_error", "config_error", "db_insert_error", "db_update_error"].includes(params.error) && `Error: ${params.error}`}
          </div>
        )}
        {params.success && (
          <div className="mt-4 rounded-lg bg-green-500/10 p-3 text-sm text-green-600">
            Successfully connected to Strava!
          </div>
        )}
      </header>

      {!isConnected ? (
        <StravaConnect />
      ) : (
        <>
          {stats && <ActivityStats stats={stats} />}
          
          {activities.length > 0 ? (
            <section>
              <h2 className="mb-4 text-lg font-semibold">Recent Activities</h2>
              <ActivityList activities={activities} />
            </section>
          ) : (
            <Card className="border-dashed bg-transparent">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
                  <Activity className="size-6 text-muted-foreground" />
                </div>
                <p className="mb-1 font-medium">No activities yet</p>
                <p className="text-sm text-muted-foreground">
                  Your Strava activities will appear here.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </PageWrapper>
  )
}
