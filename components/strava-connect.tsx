import Link from "next/link"

export function StravaConnect() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card py-16 text-center">
      <div className="mb-4 text-4xl">🏃</div>
      <h2 className="mb-2 text-lg font-medium text-foreground">
        Connect Strava
      </h2>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        Connect your Strava account to display your running, cycling, and workout activities.
      </p>
      <Link
        href="/api/strava/auth"
        className="inline-flex items-center gap-2 rounded-lg bg-[#FC4C02] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#E34402]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
        >
          <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
        </svg>
        Connect with Strava
      </Link>
    </div>
  )
}
