import { getImageProps } from "next/image"
import type { SizedPhoto } from "@/lib/types"

// The images next.config.mjs lets the optimizer touch: covers in public/ and
// photos in the site's Blob store. Anything else is served as it is.
const OPTIMIZABLE = /^(\/covers\/|https:\/\/hebbkx1anhila5yf\.public\.blob\.vercel-storage\.com\/)/

/**
 * `src`, `srcSet` and `sizes` for an ordinary <img>, through Next's image
 * optimizer: the image is resized to the width it is drawn at (times the
 * screen's density) and served as AVIF or WebP, instead of the full-size
 * original. `width` and `height` give its shape; the markup stays the caller's.
 */
export function imageSources(src: string, width: number, height: number, sizes: string) {
  if (!OPTIMIZABLE.test(src)) return { src }
  const { props } = getImageProps({ src, alt: "", width, height, sizes })
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes }
}

/** The same, for a photo at its own size. */
export function photoSources(photo: SizedPhoto, sizes: string) {
  return imageSources(photo.url, photo.width, photo.height, sizes)
}
