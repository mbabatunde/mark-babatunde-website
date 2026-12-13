"use client"

import { useState, useEffect } from "react"
import { Clock } from "lucide-react"

export function StatusTimestamp() {
  const [timestamp, setTimestamp] = useState<string>("")
  const [timezone, setTimezone] = useState<string>("")

  useEffect(() => {
    const now = new Date()
    
    // Format timestamp in user's local timezone
    const formattedTime = now.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    
    // Get timezone abbreviation
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    const tzAbbr = now.toLocaleTimeString("en-US", { timeZoneName: "short" }).split(" ").pop() || tz
    
    setTimestamp(formattedTime)
    setTimezone(tzAbbr)
  }, [])

  if (!timestamp) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="size-4" aria-hidden="true" />
        <span>Loading…</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Clock className="size-4" aria-hidden="true" />
      <span className="tabular">Last updated: {timestamp} {timezone}</span>
    </div>
  )
}
