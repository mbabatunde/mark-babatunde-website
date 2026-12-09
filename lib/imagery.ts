// Close-up industrial design photography, self-hosted from Unsplash under the
// Unsplash License. Each photo ships at 1280 and 2560px wide.
export interface IndustrialImage {
  slug: string
  photographer: string
  url: string
  // How dark the flat scrim over the photo is, so white text stays legible.
  scrim: number
  position?: string
}

export const IMAGES = {
  radioDial: {
    slug: "radio-dial",
    photographer: "Alexandr Popadin",
    url: "https://unsplash.com/photos/close-up-of-an-old-radio-dial-with-a-knob-avSdYFk_TMs",
    scrim: 0.45,
  },
  guitarKnobs: {
    slug: "guitar-knobs",
    photographer: "byVlado",
    url: "https://unsplash.com/photos/close-up-of-two-white-guitar-control-knobs-d8FzwoW80H0",
    scrim: 0.4,
  },
  shutterDial: {
    slug: "shutter-dial",
    photographer: "5010",
    url: "https://unsplash.com/photos/close-up-of-a-vintage-cameras-shutter-speed-dial-1PswupGLdhA",
    scrim: 0.45,
  },
  speakerGrille: {
    slug: "speaker-grille",
    photographer: "Luca Bravo",
    url: "https://unsplash.com/photos/gray-steel-mesh-hole-screen-_XnDTTUuWSA",
    scrim: 0.5,
  },
  ventSlits: {
    slug: "vent-slits",
    photographer: "Zulfugar Karimov",
    url: "https://unsplash.com/photos/close-up-of-a-dark-gray-perforated-surface-with-diagonal-slits-lxOQO5nuGoY",
    scrim: 0.45,
  },
  lens: {
    slug: "lens",
    photographer: "Al Mansur",
    url: "https://unsplash.com/photos/black-camera-lens-with-markings-JugPNrj0hro",
    scrim: 0.3,
    position: "50% 55%",
  },
  brushedMetal: {
    slug: "brushed-metal",
    photographer: "apryan widodo",
    url: "https://unsplash.com/photos/brushed-metal-surface-with-light-reflection-tRrIXmtOmL4",
    scrim: 0.5,
  },
  whiteMesh: {
    slug: "white-mesh",
    photographer: "Howard Bouchevereau",
    url: "https://unsplash.com/photos/close-up-of-a-white-cylindrical-speaker-with-mesh-texture-lVdcjB_ehWY",
    scrim: 0.55,
    position: "50% 30%",
  },
} satisfies Record<string, IndustrialImage>

// The homepage cycles through these, one at a time.
export const HOME_IMAGES: IndustrialImage[] = [
  IMAGES.radioDial,
  IMAGES.shutterDial,
  IMAGES.guitarKnobs,
  IMAGES.speakerGrille,
]

export function imageSrc(image: IndustrialImage, width: 1280 | 2560) {
  return `/images/industrial/${image.slug}-${width}.webp`
}

export function imageSrcSet(image: IndustrialImage) {
  return `${imageSrc(image, 1280)} 1280w, ${imageSrc(image, 2560)} 2560w`
}
