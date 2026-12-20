"use client"

import { useState, ViewTransition } from "react"
import { usePathname } from "next/navigation"
import { usePhoneLayout } from "@/hooks/use-phone-layout"
import { BackLink } from "@/components/back-link"
import { SectionKeys } from "@/components/section-keys"

/**
 * A section's title, with a back arrow before it. Pointing at the title, or
 * clicking it, slides in the keys that open this section from anywhere.
 *
 * Every section's title sits in the same spot, so moving between sections
 * doesn't move it: the old words fade out and the new ones fade in, in place
 * (the title-swap transition in globals.css), while the page below rises in.
 * Not on phones, which skip view transitions (see usePhoneLayout).
 */
export function PageTitle({ title, description }: { title: string; description?: React.ReactNode }) {
  const pathname = usePathname()
  const [pinned, setPinned] = useState(false)
  const phone = usePhoneLayout()

  return (
    <ViewTransition name="page-title" share={phone ? "none" : "title-swap"} default="none">
    <div className="pt-12 pb-14 sm:pt-20 sm:pb-20">
      <div className="group flex items-center gap-4">
        <BackLink />
        <h1 className="text-title cursor-default" onClick={() => setPinned((value) => !value)}>
          {title}
        </h1>
        <SectionKeys
          href={pathname}
          className="-translate-x-1.5 self-center opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 data-[pinned=true]:translate-x-0 data-[pinned=true]:opacity-100 motion-reduce:translate-x-0"
          pinned={pinned}
        />
      </div>
      {description && <p className="mt-4 max-w-md text-pretty text-muted-foreground">{description}</p>}
    </div>
    </ViewTransition>
  )
}
