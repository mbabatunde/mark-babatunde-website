import { format } from "date-fns"
import type { Metadata } from "next"
import { PageWrapper } from "@/components/page-wrapper"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import { getAllPosts, type PostSummary } from "@/lib/all-posts"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes and ideas on software, design, and the web.",
}

function byYear(posts: PostSummary[]) {
  const years = new Map<number, PostSummary[]>()
  for (const post of posts) {
    const year = new Date(post.created_at).getFullYear()
    years.set(year, [...(years.get(year) ?? []), post])
  }
  return [...years]
}

export default async function BlogPage() {
  const posts = await getAllPosts()

  return (
    <PageWrapper title="Writing">
      <Sections>
        <Section>
          <Note>Notes on software, design, and the web.</Note>
        </Section>
        {posts.length > 0 ? (
          byYear(posts).map(([year, yearPosts]) => (
            <Section key={year} title={String(year)}>
              <Rows>
                {yearPosts.map((post) => (
                  <Row
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    title={post.title}
                    meta={<time dateTime={post.created_at}>{format(new Date(post.created_at), "MMM d")}</time>}
                  />
                ))}
              </Rows>
            </Section>
          ))
        ) : (
          <Section>
            <Note>No posts yet. Check back soon.</Note>
          </Section>
        )}
      </Sections>
    </PageWrapper>
  )
}
