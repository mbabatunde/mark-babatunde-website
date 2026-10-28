import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Activity } from "lucide-react"

export function StravaConnect() {
  return (
    <Card className="border-dashed bg-transparent">
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC4C02]/20 to-[#FC4C02]/5">
          <Activity className="size-8 text-[#FC4C02]" />
        </div>
        <h2 className="mb-2 text-lg font-semibold">Connect Strava</h2>
        <p className="mb-6 max-w-sm text-sm text-muted-foreground">
          Connect your Strava account to display your running, cycling, and workout activities.
        </p>
        <Button asChild className="gap-2 bg-[#9E3000] text-white hover:bg-[#8A2A00]">
          <Link href="/api/strava/auth">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4"
            >
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
            </svg>
            Connect with Strava
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
