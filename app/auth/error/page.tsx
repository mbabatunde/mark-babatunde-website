import { PageWrapper } from "@/components/page-wrapper"
import Link from "next/link"

export default function AuthErrorPage() {
  return (
    <PageWrapper title="Sign-in error" description="Something went wrong while signing in.">
      <p className="text-center">
        <Link href="/" className="text-link">
          Go home
        </Link>
      </p>
    </PageWrapper>
  )
}
