import { PageWrapper } from "@/components/page-wrapper"
import { ActivityList } from "@/components/activity-list"
import { ActivityStats } from "@/components/activity-stats"
import { StravaConnect } from "@/components/strava-connect"
import { getActivities, getAthleteStats, getValidAccessToken } from "@/lib/strava"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Activity",
  description: "Running, cycling, and workout activities from Strava.",
}

export default async function ActivityPage() {
  const accessToken = await getValidAccessToken()
  const isConnected = !!accessToken

  const [activities, stats] = await Promise.all([
    isConnected ? getActivities(20) : Promise.resolve([]),
    isConnected ? getAthleteStats() : Promise.resolve(null),
  ])

  return (
    <PageWrapper>
      <header className="mb-8">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
          Activity
        </h1>
        <p className="text-muted-foreground">
          Running, cycling, and workout activities from Strava.
        </p>
      </header>

      {!isConnected ? (
        <StravaConnect />
      ) : (
        <>
          {stats && <ActivityStats stats={stats} />}
          
          {activities.length > 0 ? (
            <section>
              <h2 className="mb-4 text-lg font-medium text-foreground">
                Recent Activities
              </h2>
              <ActivityList activities={activities} />
            </section>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="mb-2 text-lg font-medium text-foreground">
                No activities yet
              </p>
              <p className="text-sm text-muted-foreground">
                Your Strava activities will appear here.
              </p>
            </div>
          )}
        </>
      )}
    </PageWrapper>
  )
}
