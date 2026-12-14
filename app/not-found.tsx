import type { Metadata } from "next"
import Link from "next/link"
import { PageWrapper } from "@/components/page-wrapper"

export const metadata: Metadata = { title: "Page not found" }

// Unknown addresses, and posts or albums that don't exist, land here, in the
// site's own type and colours rather than Next.js's plain default.
export default function NotFound() {
  return (
    <PageWrapper title="Page not found" description="There’s nothing at this address. It may have moved, or the link may be wrong.">
      <p className="text-muted-foreground">
        Try the{" "}
        <Link href="/" className="text-link text-foreground">
          home page
        </Link>{" "}
        or{" "}
        <Link href="/writing" className="text-link text-foreground">
          writing
        </Link>
        .
      </p>
    </PageWrapper>
  )
}
