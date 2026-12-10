import type { Metadata } from "next"
import { format } from "date-fns"
import { BrandIcon } from "@/components/brand-icons"
import { PageWrapper } from "@/components/page-wrapper"
import { Row, Rows, Section, Sections } from "@/components/section"
import {
  APPLE_MUSIC_PROFILE_URL,
  getHeavyRotation,
  getRecentlyPlayedCollections,
  getRecentlyPlayedSongs,
  type RecentSong,
} from "@/lib/apple-music"
import { createPublicClient } from "@/lib/supabase/public"
import type { Album } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = {
  title: "Music",
  description: "What I've been listening to on Apple Music.",
}

async function getAlbumLog(): Promise<Album[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase.from("albums").select("*").order("listened_at", { ascending: false })
  if (error) console.error("Could not load the album log:", error.message)
  return data || []
}

// Counts each value and returns the most common first.
function tally(values: string[]) {
  const counts = new Map<string, number>()
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1])
}

function duration(ms: number | null) {
  if (!ms) return null
  const seconds = Math.round(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

function Now({ songs }: { songs: RecentSong[] }) {
  const [song] = songs
  if (!song) {
    return (
      <Section title="Now">
        <Rows>
          <Row
            href={APPLE_MUSIC_PROFILE_URL}
            title="Apple Music"
            description="the live feed is offline, follow along on my profile"
            meta="@realbabs"
          />
        </Rows>
      </Section>
    )
  }

  const [topGenre] = tally(songs.flatMap((s) => s.genres))
  const artists = new Set(songs.map((s) => s.artistName)).size
  return (
    <Section title="Now">
      <div className="flex items-start gap-4">
        {song.artworkUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={song.artworkUrl}
            alt=""
            width={64}
            height={64}
            decoding="async"
            className="media-frame size-16 shrink-0 rounded-md bg-muted object-cover"
          />
        )}
        <div className="min-w-0">
          <p className="truncate">
            {song.url ? (
              <a href={song.url} target="_blank" rel="noopener noreferrer" className="row-link">
                {song.name}
              </a>
            ) : (
              song.name
            )}
          </p>
          <p className="truncate text-muted-foreground">
            {song.artistName}
            {song.albumName && `, ${song.albumName}`}
          </p>
          {songs.length > 1 && (
            <p className="tabular mt-2 text-muted-foreground">
              {[plural(songs.length, "track"), plural(artists, "artist"), topGenre?.[0]].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
    </Section>
  )
}

export default async function MusicPage() {
  const [albums, songs, rotation, recentCollections] = await Promise.all([
    getAlbumLog(),
    getRecentlyPlayedSongs(30),
    getHeavyRotation(8),
    getRecentlyPlayedCollections(8),
  ])
  // Heavy rotation needs a few weeks of history; until then, show what was
  // started most recently.
  const shelf = rotation.length > 0 ? rotation : recentCollections
  const onRepeat = tally(songs.map((s) => s.artistName)).slice(0, 5)

  return (
    <PageWrapper
      title="Music"
      description={
        <>
          What I&apos;ve been listening to, live from{" "}
          <a
            href={APPLE_MUSIC_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex items-center gap-1 whitespace-nowrap text-foreground"
          >
            <BrandIcon brand="AppleMusic" colored className="size-3.5" />
            Apple Music
          </a>
          , and a log of albums worth writing down.
        </>
      }
    >
      <Sections>

        <Now songs={songs} />

        {songs.length > 1 && (
          <Section title="On repeat">
            <Rows>
              {onRepeat.map(([artist, plays]) => (
                <Row key={artist} title={artist} meta={plural(plays, "play")} />
              ))}
            </Rows>
          </Section>
        )}

        {shelf.length > 0 && (
          <Section title={rotation.length > 0 ? "Rotation" : "Started"}>
            <Rows>
              {shelf.map((item) => (
                <Row
                  key={`${item.kind}-${item.id}`}
                  href={item.url ?? APPLE_MUSIC_PROFILE_URL}
                  title={item.name}
                  description={item.subtitle}
                  meta={item.kind[0].toUpperCase() + item.kind.slice(1)}
                />
              ))}
            </Rows>
          </Section>
        )}

        {songs.length > 1 && (
          <Section title="Recent">
            <Rows>
              {songs.slice(1, 20).map((song, i) => (
                <Row
                  // The same song can be played twice in a row, and this list
                  // never reorders, so its position is part of its identity.
                  // eslint-disable-next-line react-doctor/no-array-index-as-key
                  key={`${song.url ?? song.name}-${i}`}
                  href={song.url ?? APPLE_MUSIC_PROFILE_URL}
                  title={song.name}
                  description={song.artistName}
                  meta={duration(song.durationMs)}
                />
              ))}
            </Rows>
          </Section>
        )}

        {albums.length > 0 && (
          <Section title="Album log">
            <Rows>
              {albums.map((album) => (
                <Row
                  key={album.id}
                  href={`/music/${album.id}`}
                  title={album.title}
                  description={album.artist}
                  meta={<time dateTime={album.listened_at}>{format(new Date(album.listened_at), "MMM yyyy")}</time>}
                />
              ))}
            </Rows>
          </Section>
        )}
      </Sections>
    </PageWrapper>
  )
}
