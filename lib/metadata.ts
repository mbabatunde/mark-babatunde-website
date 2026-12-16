import type { Metadata } from "next"

export const SITE_NAME = "Mark Babatunde"
export const SITE_URL = "https://markbabatunde.com"
export const SITE_DESCRIPTION = "Design engineer who builds and writes about design, technology, and AI."

// app/opengraph-image.tsx draws it. A page that sets its own openGraph loses
// the inherited image (Next merges metadata shallowly), so name it here.
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}, design engineer`,
}

interface PageMetadata {
  /** The page's own name; the site name is added after it. Omit for the home page. */
  title?: string
  description: string
  /** The page's canonical path, without query strings such as ?tag= or ?view=. */
  path: string
  openGraph?: NonNullable<Metadata["openGraph"]>
}

/**
 * Title, description, canonical URL and both share cards for one page, from
 * one place so they always agree. `metadataBase` in the root layout makes the
 * paths absolute.
 */
export function pageMetadata({ title, description, path, openGraph }: PageMetadata): Metadata {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME
  return {
    title: title ? title : { absolute: SITE_NAME },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title: fullTitle,
      description,
      url: path,
      images: [SHARE_IMAGE],
      ...openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
  }
}
