"use client"

import { useEffect, useState } from "react"

export function OnlineIndicator() {
  const [isOnline, setIsOnline] = useState(false)

  useEffect(() => {
    // User is online when viewing the page
    setIsOnline(true)

    const handleVisibilityChange = () => {
      setIsOnline(!document.hidden)
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [])

  if (!isOnline) return null

  return (
    <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-75" />
      <span className="relative inline-flex size-3 rounded-full bg-green-500 ring-2 ring-background" />
    </span>
  )
}
