import ReactMarkdown, { type Components } from "react-markdown"

// Long-form text at the same 14px as the rest of the site, with a little
// more leading for reading. Subheads trail a hairline to the right edge.
const components: Components = {
  h1: ({ children }) => <h2 className="prose-rule mt-10 mb-3">{children}</h2>,
  h2: ({ children }) => <h2 className="prose-rule mt-10 mb-3">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-8 mb-2 text-muted-foreground">{children}</h3>,
  p: ({ children }) => <p className="mb-4 leading-[1.4rem] text-pretty">{children}</p>,
  ul: ({ children }) => <ul className="mb-4 list-disc space-y-1 pl-5 leading-[1.4rem] marker:text-muted-foreground">{children}</ul>,
  ol: ({ children }) => <ol className="mb-4 list-decimal space-y-1 pl-5 leading-[1.4rem] marker:text-muted-foreground">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="mb-4 border-l border-border pl-4 text-muted-foreground">{children}</blockquote>
  ),
  a: ({ children, href }) => (
    <a href={href} className="text-link">
      {children}
    </a>
  ),
  code: ({ children, className }) => (
    <code className={`${className ?? ""} rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.8125rem]`}>{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="mb-5 overflow-x-auto rounded-md bg-muted p-4 font-mono text-[0.8125rem] leading-5 [&_code]:bg-transparent [&_code]:p-0">
      {children}
    </pre>
  ),
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={typeof src === "string" ? src : undefined}
      alt={alt || ""}
      loading="lazy"
      className="media-frame my-6 h-auto max-w-full rounded-md"
    />
  ),
  hr: () => <hr className="my-8 border-border" />,
}

export function MarkdownContent({ content }: { content: string }) {
  return <ReactMarkdown components={components}>{content}</ReactMarkdown>
}
