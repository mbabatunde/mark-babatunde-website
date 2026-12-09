import { Activity } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export function StravaConnect() {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Activity aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Connect Strava</EmptyTitle>
        <EmptyDescription>
          Connect a Strava account to show running, cycling, and workout activities.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          {/* A full page load: this starts an OAuth redirect, so it must not be prefetched. */}
          {/* eslint-disable-next-line react-doctor/nextjs-no-a-element */}
          <a href="/api/strava/auth">Connect with Strava</a>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
