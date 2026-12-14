import { AppleMusicConnect } from "@/components/admin/apple-music-connect"
import { createDeveloperToken, getLastPlayedSong } from "@/lib/apple-music"

export const metadata = { title: "Apple Music" }

export default async function AdminAppleMusicPage() {
  let developerToken: string | null = null
  let signingError: string | null = null
  try {
    developerToken = createDeveloperToken()
  } catch (error) {
    signingError = error instanceof Error ? error.message : String(error)
  }
  const lastPlayed = developerToken ? await getLastPlayedSong() : null

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Apple Music</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shows the last song you played on the homepage.
        </p>
      </div>

      {!developerToken ? (
        <p className="text-sm text-muted-foreground">
          {signingError
            ? `Could not sign a developer token: ${signingError}`
            : "Set APPLE_MUSIC_TEAM_ID, APPLE_MUSIC_KEY_ID and APPLE_MUSIC_PRIVATE_KEY, then reload this page."}
        </p>
      ) : (
        <>
          <section className="rounded-lg border border-border p-4 text-sm">
            <h2 className="font-medium">Status</h2>
            <p className="mt-1 text-muted-foreground">
              {process.env.APPLE_MUSIC_USER_TOKEN
                ? lastPlayed
                  ? `Connected. Last played: ${lastPlayed.name} by ${lastPlayed.artistName}.`
                  : "A user token is set, but Apple Music returned nothing. It may have expired; connect again."
                : "Not connected yet."}
            </p>
          </section>
          <AppleMusicConnect developerToken={developerToken} />
        </>
      )}
    </div>
  )
}
