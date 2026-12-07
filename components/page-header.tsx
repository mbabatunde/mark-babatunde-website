// The shared top-of-page header: a spec label over the page's wordmark.
export function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="mb-14">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h1 className="display-heading">{title}</h1>
    </header>
  )
}
