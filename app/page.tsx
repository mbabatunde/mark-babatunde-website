import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getLastPlayedSong } from "@/lib/apple-music"
import { getAllPosts } from "@/lib/all-posts"
import { getAlbums } from "@/lib/albums"
import { getCurrentBook } from "@/lib/books"
import { PROJECTS } from "@/lib/projects"
import { SITE_DESCRIPTION, pageMetadata } from "@/lib/metadata"
import { SOCIAL_LINKS } from "@/lib/social"
import { BrandIcon } from "@/components/brand-icon"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectLogo } from "@/components/project-list"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { WavingName } from "@/components/waving-name"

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

/** A muted label and a short list of plain links: the whole of a home section. */
function List({ title, href, items }: { title: string; href?: string; items: Item[] }) {
  if (items.length === 0) return null
  return (
    <section aria-label={title} className="grid content-start grid-cols-[5rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4 lg:grid-cols-1 lg:gap-1">
      <h2 className="self-start text-muted-foreground pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center">
        {href ? (
          // The label opens the whole section; the arrow slides on hover. On
          // touch screens the padding makes it a full-size tap target
          // without moving anything.
          <Link
            href={href}
            className="group inline-flex items-center gap-1.5 transition-colors duration-150 hover:text-foreground pointer-coarse:-my-2.5 pointer-coarse:py-2.5"
          >
            {title}
            <ArrowRight className="nudge-x size-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        ) : (
          title
        )}
      </h2>
      {/* On touch screens each link is a full 44px row, like the site's other
          tap targets, so the rows need no gap between them. */}
      <ul className="space-y-1.5 pointer-coarse:space-y-0">
        {items.map((item) => {
          const external = /^https?:\/\//.test(item.href)
          return (
            <li key={item.href} className="flex items-center gap-2.5">
              {item.icon}
              <span className="min-w-0">
              {item.prefix && <span className="text-muted-foreground">{item.prefix} </span>}
              {external ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className={ITEM_LINK}>
                  {item.label}
                </a>
              ) : (
                <Link href={item.href} className={ITEM_LINK}>
                  {item.label}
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
  if (lastPlayed) lately.push({ href: "/music", prefix: "Listening to", label: lastPlayed.name })
  else if (album) lately.push({ href: `/music/${album.slug}`, prefix: "Listening to", label: album.title })
  if (book) lately.push({ href: "/books", prefix: "Reading", label: book.title })

  return (
    <PageWrapper bare>
      {/* One size of text in two colours, a few links, and room around them.
          On desktop the intro sits at the top and the lists at the bottom. */}
      <div className="flex flex-1 flex-col text-base sm:text-lg">
        <div className="pt-8 phone-short:pt-5 phone-tiny:pt-3 sm:pt-12 lg:pt-6">
          <WavingName
            name="Mark Babatunde"
            className="text-[2.25rem] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[2.75rem]"
          />
          <p className="mt-2 text-xl text-muted-foreground sm:text-2xl">Design Engineer</p>
          <ul aria-label="Find me on" className="mt-5 flex items-center gap-2 phone-short:mt-4 phone-tiny:mt-3">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.href}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      className="press grid size-11 place-items-center rounded-full border border-border bg-card hover:border-input hover:bg-secondary active:bg-secondary"
                    >
                      <BrandIcon brand={link.brand} colored={link.brand !== "GitHub"} className="size-4" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent sideOffset={6}>{link.label}</TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 grid gap-6 phone-short:mt-6 phone-short:gap-5 phone-tiny:mt-4 phone-tiny:gap-4 sm:mt-20 sm:gap-8 lg:mt-auto lg:grid-cols-3 lg:gap-10 lg:pt-16">
          <List
            title="Projects"
            href="/projects"
            items={PROJECTS.slice(0, SHOWN).map((project) => ({
              href: project.url,
              label: project.name,
              icon: <ProjectLogo project={project} className="size-5 shrink-0 rounded-[5px] [&_svg]:size-3" />,
            }))}
          />
          <List
            title="Writing"
            href="/writing"
            items={posts.slice(0, SHOWN).map((post) => ({ href: `/writing/${post.slug}`, label: post.title }))}
          />
          <List title="Lately" items={lately} />
        </div>
      </div>
    </PageWrapper>
  )
}
