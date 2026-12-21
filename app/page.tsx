import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getLastPlayedSong } from "@/lib/apple-music"
import { getAllPosts } from "@/lib/all-posts"
import { getAlbums } from "@/lib/albums"
import { getCurrentBook } from "@/lib/books"
import { PROJECTS } from "@/lib/projects"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, pageMetadata } from "@/lib/metadata"
import { SOCIAL_LINKS } from "@/lib/social"
import { cn } from "@/lib/utils"
import { BrandIcon } from "@/components/brand-icon"
import { JsonLd } from "@/components/json-ld"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectLogo } from "@/components/project-list"
import { NameWithCards } from "@/components/name-cards"
import { EqualizerIcon, ReadingIcon } from "@/components/lately-icons"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" })

const SHOWN = 2

/** A list link: underlined text, and a full 44px tap target on touch screens. */
const ITEM_LINK = "text-link inline-flex items-center pointer-coarse:min-h-11"

interface Item {
  href: string
  label: string
  /** A muted word before the link, when the link alone doesn't say what it is. */
  prefix?: string
  /** A small mark before the link, e.g. a project's favicon. */
  icon?: React.ReactNode
}

/** One row of the home index: the section name on the left, a short list of plain links on the right. */
function List({ title, href, items }: { title: string; href?: string; items: Item[] }) {
  if (items.length === 0) return null
  return (
    <section
      aria-label={title}
      className="grid gap-2 border-t border-border py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-10 sm:py-7 pointer-coarse:gap-0 pointer-coarse:py-3 sm:pointer-coarse:py-5"
    >
      <h2 className="self-start font-display font-medium tracking-[-0.015em] text-muted-foreground pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center">
        {href ? (
          // The label opens the whole section; the arrow slides on hover.
          <Link
            href={href}
            className="group inline-flex items-center gap-1 transition-colors duration-150 hover:text-foreground pointer-coarse:-my-2.5 pointer-coarse:py-2.5"
          >
            {title}
            <ArrowRight className="nudge-x size-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        ) : (
          title
        )}
      </h2>
      {/* On touch screens each link is a full 44px row, so the rows need no gap. */}
      <ul className="space-y-2 pointer-coarse:space-y-0">
        {items.map((item) => {
          const external = /^https?:\/\//.test(item.href)
          const label = item.prefix ? <span className="truncate">{item.label}</span> : item.label
          return (
            <li key={item.href} className="flex items-start gap-2.5">
              {/* One line tall, so the icon sits beside the first line when the text wraps. */}
              {item.icon && <span className="flex h-[1lh] shrink-0 items-center pointer-coarse:h-11">{item.icon}</span>}
              {/* A row with a muted prefix ("Listening to …") stays on one line;
                  a title too long for it ends in an ellipsis instead of wrapping. */}
              <span className={item.prefix ? "flex min-w-0 items-baseline whitespace-nowrap" : "min-w-0"}>
                {item.prefix && <span className="mr-[0.25em] shrink-0 text-muted-foreground">{item.prefix}</span>}
                {external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={item.prefix ? cn(ITEM_LINK, "min-w-0") : ITEM_LINK}>
                    {label}
                  </a>
                ) : (
                  <Link href={item.href} className={item.prefix ? cn(ITEM_LINK, "min-w-0") : ITEM_LINK}>
                    {label}
                  </Link>
                )}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default async function HomePage() {
  const [posts, lastPlayed] = await Promise.all([getAllPosts(), getLastPlayedSong()])
  const [album] = getAlbums()
  const book = getCurrentBook()

  const lately: Item[] = []
  const listening = <EqualizerIcon />
  if (lastPlayed) lately.push({ href: "/music", prefix: "Listening to", label: lastPlayed.name, icon: listening })
  else if (album) lately.push({ href: `/music/${album.slug}`, prefix: "Listening to", label: album.title, icon: listening })
  if (book) lately.push({ href: "/books", prefix: "Reading", label: book.title, icon: <ReadingIcon /> })

  return (
    <PageWrapper bare>
      {/* Who the site is about, from what this page shows: name, role, city and profiles. */}
      <JsonLd
        data={{
          "@type": "Person",
          name: SITE_NAME,
          url: SITE_URL,
          jobTitle: "Design Engineer",
          description: SITE_DESCRIPTION,
          address: { "@type": "PostalAddress", addressLocality: "Atlanta", addressRegion: "GA", addressCountry: "US" },
          sameAs: SOCIAL_LINKS.map((link) => link.href),
        }}
      />
      {/* A name, a line, and an index: hairline rows with a small label on the left. */}
      <div className="text-base sm:text-[1.0625rem]">
        <div className="pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20">
          <p className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground">
            <span aria-hidden="true">📍</span>
            <span>
              Currently: <span className="text-foreground">Atlanta, GA</span>
            </span>
          </p>
          <NameWithCards name="Mark Babatunde" className="text-display" />
          <p className="mt-4 max-w-md text-muted-foreground">{SITE_DESCRIPTION}</p>
        </div>

        {/* No closing line under the last row: the list just ends, and the footer's hairline closes the page. */}
        <div>
          <List
            title="Projects"
            href="/projects"
            items={PROJECTS.slice(0, SHOWN).map((project) => ({
              href: project.url,
              label: project.name,
              icon: <ProjectLogo project={project} className="size-5 shrink-0 rounded-[4px] [&_svg]:size-3" />,
            }))}
          />
          <List
            title="Writing"
            href="/writing"
            items={posts.slice(0, SHOWN).map((post) => ({ href: `/writing/${post.slug}`, label: post.title }))}
          />
          <List title="Lately" items={lately} />
          <List
            title="Elsewhere"
            items={SOCIAL_LINKS.map((link) => ({
              href: link.href,
              label: link.label,
              icon: <BrandIcon brand={link.brand} className="size-3.5 text-muted-foreground" />,
            }))}
          />
        </div>
      </div>
    </PageWrapper>
  )
}
