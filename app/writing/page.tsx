import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import { formatDate, groupByYearMonth } from "@/lib/dates"
import { PageWrapper } from "@/components/page-wrapper"
import { Month, Note, Row, Rows, Section, Sections } from "@/components/section"
import { getAllPosts } from "@/lib/all-posts"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = pageMetadata({
  title: "Writing",
  description: "Notes and ideas on software, design, and the web.",
  path: "/writing",
})

export default async function WritingPage() {
  const posts = await getAllPosts()

  return (
    <PageWrapper title="Writing" description="Notes on software, design, and the web.">
      <Sections>
        {posts.length > 0 ? (
          groupByYearMonth(posts, (post) => post.created_at).map(({ year, months }) => (
            <Section key={year} title={String(year)}>
              {months.map((month) => (
                <Month key={month.key} label={month.label}>
                  <Rows>
                    {month.items.map((post) => (
                      <Row
                        key={post.id}
                        href={`/writing/${post.slug}`}
                        title={post.title}
                        description={post.excerpt}
                        meta={<time dateTime={post.created_at}>{formatDate(post.created_at, "dayMonth")}</time>}
                      />
                    ))}
                  </Rows>
                </Month>
              ))}
            </Section>
          ))
        ) : (
          <Note>No posts yet. Check back soon.</Note>
        )}
      </Sections>
    </PageWrapper>
  )
}
