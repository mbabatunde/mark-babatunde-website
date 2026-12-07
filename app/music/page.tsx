import type { Metadata } from "next"
import Link from "next/link"
import { format } from "date-fns"
import { Disc3 } from "lucide-react"
import { AnimatedIcon, HoverGroup } from "@/components/animated-icon"
import { Equalizer } from "@/components/equalizer"
import { PageHeader } from "@/components/page-header"
import { PageWrapper } from "@/components/page-wrapper"
import {
  APPLE_MUSIC_PROFILE_URL,
  getHeavyRotation,
  getRecentlyPlayedCollections,
  getRecentlyPlayedSongs,
  type MusicCollection,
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
  const { data, error } = await supabase
    .from("albums")
    .select("*")
    .order("listened_at", { ascending: false })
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
  if (!ms) return "–:––"
  const seconds = Math.round(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

function Artwork({ src, className }: { src: string | null; className: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      loading="lazy"
      decoding="async"
      src={src}
      alt=""
      className={`${className} border border-border bg-muted object-cover`}
    />
  ) : (
    <span className={`${className} grid place-items-center border border-border bg-muted text-muted-foreground`}>
      <Disc3 className="size-1/3" strokeWidth={1.5} aria-hidden="true" />
    </span>
  )
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <HoverGroup href={href} external className="subtle-link">
      {children}
      <AnimatedIcon name="arrow-up-right" size={13} />
    </HoverGroup>
  )
}

function Deck({ song, songs }: { song: RecentSong | undefined; songs: RecentSong[] }) {
  const artists = new Set(songs.map((s) => s.artistName)).size
  const minutes = Math.round(songs.reduce((sum, s) => sum + (s.durationMs ?? 0), 0) / 60000)
  const [topGenre] = tally(songs.flatMap((s) => s.genres))

  return (
    <section aria-label={song ? "Last played" : "Apple Music"} className="panel overflow-hidden">
      <div className="flex items-center justify-between px-6 pt-3 spec-label">
        <span>Deck · A</span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="signal-led" data-live={song ? true : undefined} data-off={song ? undefined : true} />
          {song ? "Last played" : "Offline"}
        </span>
      </div>

      <div className="grid gap-6 p-6 pt-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
        <Artwork src={song?.artworkUrl ?? null} className="aspect-square w-32 rounded-sm sm:w-full" />
        <div className="flex min-w-0 flex-col justify-between gap-6">
          {song ? (
            <div className="min-w-0">
              <p className="truncate text-xl font-semibold tracking-tight">
                {song.url ? (
                  <a href={song.url} target="_blank" rel="noopener noreferrer" className="hover:underline hover:decoration-border hover:underline-offset-4">
                    {song.name}
                  </a>
                ) : (
                  song.name
                )}
              </p>
              <p className="mt-1 truncate text-muted-foreground">{song.artistName}</p>
              {song.albumName && (
                <p className="mt-2 truncate spec-label">{song.albumName}</p>
              )}
            </div>
          ) : (
            <div>
              <p className="text-xl font-semibold tracking-tight">Listening on Apple Music</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                The live feed is offline right now. Follow along on my profile instead.
              </p>
            </div>
          )}

          {songs.length > 0 && (
            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-4">
              {[
                ["Tracks", songs.length],
                ["Artists", artists],
                [topGenre ? "Genre" : "Minutes", topGenre ? topGenre[0] : minutes],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="spec-label">{label}</dt>
                  <dd className="mt-1 truncate font-mono text-sm tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border px-6 py-2.5 spec-label">
        <span className="flex items-center gap-2.5">
          {song && <Equalizer className="text-signal" />}
          {song ? "Recent plays" : "music.apple.com"}
        </span>
        <ExternalLink href={APPLE_MUSIC_PROFILE_URL}>Profile</ExternalLink>
      </div>
    </section>
  )
}

function OnRepeat({ songs }: { songs: RecentSong[] }) {
  const artists = tally(songs.map((s) => s.artistName)).slice(0, 5)
  const most = artists[0]?.[1] ?? 1
  return (
    <section aria-labelledby="on-repeat-heading">
      <div className="section-heading">
        <h2 id="on-repeat-heading">On repeat</h2>
        <p className="text-muted-foreground">Last {songs.length} plays</p>
      </div>
      <ol className="space-y-3.5">
        {artists.map(([artist, plays], i) => (
          <li key={artist}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="truncate">{artist}</span>
              <span className="shrink-0 font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                {String(plays).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-1.5 h-[3px] rounded-full bg-muted">
              <div
                className={`h-full rounded-full ${i === 0 ? "bg-signal" : "bg-foreground/60"}`}
                style={{ width: `${(plays / most) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Shelf({ title, items }: { title: string; items: MusicCollection[] }) {
  return (
    <section aria-labelledby="shelf-heading">
      <div className="section-heading">
        <h2 id="shelf-heading">{title}</h2>
        <p className="text-muted-foreground">{items.length} titles</p>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
        {items.map((item) => (
          <li key={`${item.kind}-${item.id}`} className="min-w-0">
            <a
              href={item.url ?? APPLE_MUSIC_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
            >
              <Artwork
                src={item.artworkUrl}
                className="aspect-square w-full rounded-sm transition-[filter] duration-300 group-hover:brightness-110"
              />
              <p className="mt-2.5 truncate text-sm font-medium group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                {item.name}
              </p>
              <p className="mt-0.5 truncate spec-label">
                {item.subtitle ?? item.kind}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Tracklist({ songs }: { songs: RecentSong[] }) {
  return (
    <section aria-labelledby="recent-tracks-heading">
      <div className="section-heading">
        <h2 id="recent-tracks-heading">Recently played</h2>
        <ExternalLink href={APPLE_MUSIC_PROFILE_URL}>Apple Music</ExternalLink>
      </div>
      <ol className="divide-y divide-border">
        {songs.map((song, i) => (
          <li key={`${song.url ?? song.name}-${i}`}>
            <a
              href={song.url ?? APPLE_MUSIC_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid grid-cols-[1.75rem_2.25rem_minmax(0,1fr)_auto] items-center gap-3 py-2.5"
            >
              <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground transition-colors group-hover:text-signal">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Artwork src={song.artworkUrl} className="size-9 rounded-[3px]" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                  {song.name}
                </span>
                <span className="block truncate text-[0.8rem] text-muted-foreground">
                  {song.artistName}
                </span>
              </span>
              <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                {duration(song.durationMs)}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

function AlbumLog({ albums }: { albums: Album[] }) {
  return (
    <section aria-labelledby="album-log-heading">
      <div className="section-heading">
        <h2 id="album-log-heading">Album log</h2>
        <p className="text-muted-foreground">{albums.length} entries</p>
      </div>
      <ol className="divide-y divide-border">
        {albums.map((album) => (
          <li key={album.id}>
            <Link
              href={`/music/${album.id}`}
              className="group grid grid-cols-[4rem_2.5rem_minmax(0,1fr)_auto] items-center gap-3 py-2.5"
            >
              <time dateTime={album.listened_at} className="post-date pt-0">
                {format(new Date(album.listened_at), "yyyy.MM")}
              </time>
              <Artwork src={album.cover_url} className="size-10 rounded-[3px]" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                  {album.title}
                </span>
                <span className="block truncate text-[0.8rem] text-muted-foreground">
                  {album.artist}
                </span>
              </span>
              <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                {album.rating !== null ? `${album.rating.toFixed(1)}/5` : "—"}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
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

  return (
    <PageWrapper>
      <PageHeader eyebrow="Listening log · via Apple Music" title="Music" />
      <div className="space-y-16">
        <Deck song={songs[0]} songs={songs} />
        {songs.length > 1 && <OnRepeat songs={songs} />}
        {shelf.length > 0 && (
          <Shelf title={rotation.length > 0 ? "Heavy rotation" : "Recently started"} items={shelf} />
        )}
        {songs.length > 1 && <Tracklist songs={songs.slice(0, 20)} />}
        {albums.length > 0 && <AlbumLog albums={albums} />}
      </div>
    </PageWrapper>
  )
}
