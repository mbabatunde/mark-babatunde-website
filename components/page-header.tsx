// The shared top-of-page header, modeled on the Writing page.
export function PageHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="mb-12">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h1 className="display-heading text-4xl">{title}</h1>
    </header>
  )
}
