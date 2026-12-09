import { cn } from "@/lib/utils"
import { imageSrc, imageSrcSet, type IndustrialImage } from "@/lib/imagery"

// A full-bleed photo with a flat scrim over it. The photo is decoration, so
// it stays out of the accessibility tree; the credit carries the attribution.
export function HeroImage({ image, priority = false }: { image: IndustrialImage; priority?: boolean }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc(image, 1280)}
        srcSet={imageSrcSet(image)}
        sizes="100vw"
        alt=""
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="absolute inset-0 size-full object-cover"
        style={image.position ? { objectPosition: image.position } : undefined}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: image.scrim }} />
    </>
  )
}

export function PhotoCredit({ image, className }: { image: IndustrialImage; className?: string }) {
  return (
    <p className={cn("text-xs text-white/70", className)}>
      Photo by{" "}
      <a
        href={image.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-white/30 underline-offset-2 transition-colors hover:text-white hover:decoration-white/70"
      >
        {image.photographer}
      </a>
    </p>
  )
}

// The top of each section page: a band of photo with the title set on it.
// It tucks under the navigation, which turns clear while it's on top.
export function PageHero({
  image,
  eyebrow,
  title,
}: {
  image: IndustrialImage
  eyebrow: string
  title: string
}) {
  return (
    <header
      data-hero
      className="relative -mt-14 flex h-80 items-end overflow-hidden bg-neutral-900 text-white sm:h-96"
    >
      <HeroImage image={image} priority />
      <div className="relative mx-auto flex w-full max-w-2xl items-end justify-between gap-6 px-5 pb-8 sm:px-8 sm:pb-10">
        <div className="min-w-0">
          <p className="text-sm text-pretty text-white/75">{eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
            {title}
          </h1>
          <PhotoCredit image={image} className="mt-3 sm:hidden" />
        </div>
        <PhotoCredit image={image} className="hidden shrink-0 pb-1.5 sm:block" />
      </div>
    </header>
  )
}
