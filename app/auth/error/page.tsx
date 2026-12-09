import { PageWrapper } from "@/components/page-wrapper"
import { Note, Row, Rows, Section, Sections } from "@/components/section"

export default function AuthErrorPage() {
  return (
    <PageWrapper title="Sign-in error">
      <Sections>
        <Section>
          <Note>Something went wrong while signing in.</Note>
        </Section>
        <Section title="Next">
          <Rows>
            <Row href="/" title="Go home" meta="→" />
          </Rows>
        </Section>
      </Sections>
    </PageWrapper>
  )
}
