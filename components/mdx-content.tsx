"use client"

import ReactMarkdown from "react-markdown"

interface MarkdownContentProps {
  content: string
}

const components = {
  h1: ({ children }: { children?: React.ReactNode }) => (
    <h1 className="mb-4 mt-10 font-sans text-3xl font-medium tracking-tight">{children}</h1>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="mb-3 mt-9 font-sans text-2xl font-medium tracking-tight">{children}</h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="mb-2 mt-7 text-xl font-medium tracking-tight">{children}</h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="mb-5 leading-8 text-foreground/90">{children}</p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="mb-5 list-disc space-y-2 pl-6 leading-7 text-foreground/90">
      {children}
    </ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="mb-5 list-decimal space-y-2 pl-6 leading-7 text-foreground/90">
      {children}
    </ol>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="mb-5 border-l border-border pl-5 text-muted-foreground">
      {children}
    </blockquote>
  ),
  a: ({
    children,
    href,
  }: {
    children?: React.ReactNode
    href?: string
  }) => (
    <a
      href={href}
      className="underline decoration-border underline-offset-4 hover:decoration-foreground"
    >
      {children}
    </a>
  ),
  code: ({
    children,
    className,
  }: {
    children?: React.ReactNode
    className?: string
  }) => (
    <code className={`${className || ""} rounded bg-muted px-1.5 py-0.5 font-mono text-[0.88em]`}>
      {children}
    </code>
  ),
  pre: ({ children }: { children?: React.ReactNode }) => (
    <pre className="mb-6 overflow-x-auto rounded-md border border-border/70 bg-muted/60 p-4 font-mono text-[0.82rem] leading-6">
      {children}
    </pre>
  ),
  img: ({ src, alt, ...props }: React.ComponentProps<"img">) => (
    <img
      {...props}
      src={typeof src === "string" ? src : undefined}
      alt={alt || ""}
      loading="lazy"
      className="my-8 h-auto max-w-full rounded-sm"
    />
  ),
  hr: () => <hr className="my-9 border-border/70" />,
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return <ReactMarkdown components={components}>{content}</ReactMarkdown>
}
