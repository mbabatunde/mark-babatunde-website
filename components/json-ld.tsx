/**
 * Structured data for search engines, as the Next.js JSON-LD guide shows:
 * a script in the page, with `<` escaped so no string can close the tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }}
    />
  )
}
