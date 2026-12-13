"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"

const VIDEO_ID = "4JZ-o3iAJv4"
const SONG = {
  title: "Can You Hear The Music",
  artist: "Ludwig Göransson",
  url: `https://www.youtube.com/watch?v=${VIDEO_ID}`,
  // YouTube's 16:9 frame with the square cover in the middle; a square crop is the cover.
  art: `https://i.ytimg.com/vi/${VIDEO_ID}/mqdefault.jpg`,
}

const TOGGLE_EVENT = "song:toggle"

/** Plays or pauses the song from anywhere, e.g. a keyboard shortcut. */
export function toggleSong() {
  window.dispatchEvent(new Event(TOGGLE_EVENT))
}

// The few parts of the YouTube IFrame API used here.
type YTPlayer = {
  playVideo(): void
  pauseVideo(): void
  seekTo(seconds: number, allowSeekAhead: boolean): void
  getCurrentTime(): number
  getDuration(): number
  getIframe(): HTMLIFrameElement
  destroy(): void
}
type YTNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string
      host?: string
      playerVars?: Record<string, number | string>
      events?: { onReady?: () => void; onStateChange?: (event: { data: number }) => void }
    }
  ) => YTPlayer
}
declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

const PLAYING = 1
const PAUSED = 2
const ENDED = 0

let api: Promise<YTNamespace> | null = null
function loadYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  api ??= new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve(window.YT!)
    }
    const script = document.createElement("script")
    script.src = "https://www.youtube.com/iframe_api"
    script.async = true
    document.head.append(script)
  })
  return api
}

type Status = "idle" | "loading" | "playing" | "paused"

/**
 * A small player for one song, bottom right on every page. Nothing plays on
 * arrival: the song stays silent until someone presses play. It keeps playing
 * from page to page, since it lives in the root layout.
 *
 * The sound comes from a YouTube player kept out of sight. YouTube's script
 * is heavy, so it loads only once the visitor first touches, clicks or types,
 * and is usually ready by the time they press play.
 */
export function SongPlayer() {
  const [status, setStatus] = useState<Status>("idle")
  const [progress, setProgress] = useState(0)
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const ready = useRef(false)
  const wantsPlay = useRef(false)
  const creating = useRef<Promise<void> | null>(null)
  const giveUp = useRef<number | undefined>(undefined)

  const create = useCallback(() => {
    creating.current ??= loadYouTube().then((YT) => {
      if (!host.current) return
      const target = document.createElement("div")
      host.current.append(target)
      player.current = new YT.Player(target, {
        videoId: VIDEO_ID,
        host: "https://www.youtube-nocookie.com",
        playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, iv_load_policy: 3 },
        events: {
          onReady: () => {
            ready.current = true
            const frame = player.current?.getIframe()
            if (frame) {
              frame.tabIndex = -1
              frame.title = `${SONG.title} by ${SONG.artist}`
            }
            if (wantsPlay.current) player.current?.playVideo()
          },
          onStateChange: ({ data }) => {
            if (data === PLAYING) {
              window.clearTimeout(giveUp.current)
              setStatus("playing")
            } else if (data === PAUSED) {
              setStatus("paused")
            } else if (data === ENDED) {
              player.current?.seekTo(0, true)
              player.current?.pauseVideo()
              setProgress(0)
              setStatus("paused")
            }
          },
        },
      })
    })
    return creating.current
  }, [])

  const toggle = useCallback(() => {
    if (status === "playing" || status === "loading") {
      wantsPlay.current = false
      window.clearTimeout(giveUp.current)
      player.current?.pauseVideo()
      setStatus("paused")
      return
    }
    wantsPlay.current = true
    setStatus("loading")
    // Called inside the tap itself when the player is ready, which phones need to allow sound.
    if (ready.current) player.current?.playVideo()
    else create()
    // A browser that refuses to start it: show play again, rather than spin forever.
    window.clearTimeout(giveUp.current)
    giveUp.current = window.setTimeout(() => {
      wantsPlay.current = false
      setStatus((current) => (current === "loading" ? "paused" : current))
    }, 8000)
  }, [status, create])

  // Get YouTube ready at the visitor's first touch, click or key press.
  useEffect(() => {
    const warm = () => create()
    const options = { once: true, passive: true } as const
    window.addEventListener("pointerdown", warm, options)
    window.addEventListener("keydown", warm, options)
    return () => {
      window.removeEventListener("pointerdown", warm)
      window.removeEventListener("keydown", warm)
    }
  }, [create])

  useEffect(() => {
    window.addEventListener(TOGGLE_EVENT, toggle)
    return () => window.removeEventListener(TOGGLE_EVENT, toggle)
  }, [toggle])

  // The thin line along the bottom shows how far into the song it is.
  useEffect(() => {
    if (status !== "playing") return
    const tick = () => {
      const p = player.current
      const duration = p?.getDuration() ?? 0
      if (p && duration > 0) setProgress(p.getCurrentTime() / duration)
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [status])

  useEffect(
    () => () => {
      window.clearTimeout(giveUp.current)
      player.current?.destroy()
    },
    []
  )

  const label = status === "playing" || status === "loading" ? "Pause" : "Play"

  return (
    <>
      {/* Made of the page's own colours: its background and
          muted text, with no drop shadow, so it sits in the page rather than on it. */}
      <div
        onPointerEnter={create}
        onFocus={create}
        className="song-player fixed right-4 bottom-[max(env(safe-area-inset-bottom),1rem)] z-40 flex h-11 max-w-[calc(100vw-9.5rem)] items-center gap-2.5 overflow-hidden rounded-xl bg-background/85 py-1 pr-1 pl-1 backdrop-blur-md sm:right-6 sm:bottom-6 sm:max-w-xs"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={SONG.art}
          alt=""
          width={36}
          height={36}
          className="media-frame size-9 shrink-0 rounded-md object-cover"
        />
        <a
          href={SONG.url}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 flex-1 leading-tight"
          aria-label={`${SONG.title} by ${SONG.artist}, on YouTube`}
        >
          <span className="block truncate text-[13px] text-foreground/90 hover:underline">{SONG.title}</span>
          <span className="block truncate text-[11px] text-muted-foreground">{SONG.artist}</span>
        </a>
        <button
          type="button"
          onClick={toggle}
          aria-label={`${label} ${SONG.title}`}
          aria-keyshortcuts="K"
          className="press relative grid size-9 shrink-0 place-items-center rounded-lg text-foreground/80 after:absolute after:-inset-1 hover:bg-secondary hover:text-foreground active:bg-secondary"
        >
          <Play
            data-hidden={label === "Pause"}
            className="icon-swap col-start-1 row-start-1 size-3.5 translate-x-px fill-current"
            strokeWidth={0}
            aria-hidden="true"
          />
          <Pause
            data-hidden={label === "Play"}
            className={cn("icon-swap col-start-1 row-start-1 size-3.5 fill-current", status === "loading" && "animate-pulse")}
            strokeWidth={0}
            aria-hidden="true"
          />
        </button>
        <span
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})` }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-foreground/30 transition-transform duration-500 ease-linear"
        />
      </div>
      {/* The YouTube player itself: out of sight and out of the tab order. */}
      <div
        ref={host}
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-px -left-px size-px overflow-hidden opacity-0"
      />
    </>
  )
}
