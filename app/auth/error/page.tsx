import Link from "next/link"
import { PageWrapper } from "@/components/page-wrapper"

export default function AuthErrorPage() {
  return (
    <PageWrapper>
      <div className="flex flex-col items-center justify-center py-20">
        <h1 className="mb-2 text-xl font-semibold text-foreground">
          Authentication Error
        </h1>
        <p className="mb-6 text-muted-foreground">
          Something went wrong during authentication.
        </p>
        <Link
          href="/"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Go Home
        </Link>
      </div>
    </PageWrapper>
  )
}
