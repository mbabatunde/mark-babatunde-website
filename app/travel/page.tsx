import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import { PLACES } from "@/lib/travel"
import { PageWrapper } from "@/components/page-wrapper"
import { TravelGlobe } from "@/components/travel-globe"

const DESCRIPTION = "Places I’ve been, and the flights between them."

export const metadata: Metadata = pageMetadata({ title: "Travel", description: DESCRIPTION, path: "/travel" })

export default function TravelPage() {
  return (
    <PageWrapper title="Travel" description={DESCRIPTION}>
      <TravelGlobe />
      <ul aria-label="Places" className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        {PLACES.map((place) => (
          <li key={place.name}>{place.name}</li>
        ))}
      </ul>
    </PageWrapper>
  )
}
