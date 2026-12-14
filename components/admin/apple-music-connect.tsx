"use client"

import Script from "next/script"
import { useState } from "react"

interface MusicKitInstance {
  authorize: () => Promise<string>
}

declare global {
  interface Window {
    MusicKit?: {
      configure: (options: {
        developerToken: string
        app: { name: string; build: string }
      }) => Promise<MusicKitInstance>
    }
  }
}

export function AppleMusicConnect({ developerToken }: { developerToken: string }) {
  const [ready, setReady] = useState(false)
  const [userToken, setUserToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function connect() {
    setError(null)
    try {
      const music = await window.MusicKit!.configure({
        developerToken,
        app: { name: "Mark Babatunde", build: "1.0.0" },
      })
      setUserToken(await music.authorize())
    } catch (err) {
      setError(err instanceof Error ? err.message : "Apple Music sign-in was cancelled.")
    }
  }

  async function copy() {
    if (!userToken) return
    await navigator.clipboard.writeText(userToken)
    setCopied(true)
  }

  return (
    <div className="space-y-4">
      <Script
        src="https://js-cdn.music.apple.com/musickit/v3/musickit.js"
        strategy="afterInteractive"
        onReady={() => setReady(Boolean(window.MusicKit))}
        onLoad={() => setReady(true)}
      />

      <button
        type="button"
        onClick={() => void connect()}
        disabled={!ready}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {ready ? "Connect Apple Music" : "Loading MusicKit…"}
      </button>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {userToken && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Add this to your environment as <code>APPLE_MUSIC_USER_TOKEN</code>{" "}
            (in <code>.env.local</code> and in your Vercel project settings), then
            restart or redeploy.
          </p>
          <textarea
            aria-label="Apple Music user token"
            readOnly
            value={userToken}
            rows={4}
            className="w-full rounded-md border border-border bg-muted p-3 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => void copy()}
            className="rounded-md border border-border px-3 py-1.5 text-sm"
          >
            {copied ? "Copied" : "Copy token"}
          </button>
        </div>
      )}
    </div>
  )
}
