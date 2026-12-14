export interface ImageSize {
  width: number
  height: number
}

/** iPhone photos are 3:4; used when an image's size can't be read. */
const FALLBACK: ImageSize = { width: 3, height: 4 }

/** EXIF orientations 5–8 are rotated a quarter turn, so width and height swap on screen. */
function jpegSize(bytes: Uint8Array): ImageSize | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint16(0) !== 0xffd8) return null
  let rotated = false
  let offset = 2
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) return null
    const marker = bytes[offset + 1]
    const length = view.getUint16(offset + 2)
    // APP1 "Exif": find the orientation tag (0x0112).
    if (marker === 0xe1 && view.getUint32(offset + 4) === 0x45786966) {
      const tiff = offset + 10
      const little = view.getUint16(tiff) === 0x4949
      const ifd = tiff + view.getUint32(tiff + 4, little)
      const entries = view.getUint16(ifd, little)
      for (let i = 0; i < entries; i++) {
        const entry = ifd + 2 + i * 12
        if (entry + 10 > bytes.length) break
        if (view.getUint16(entry, little) === 0x0112) rotated = view.getUint16(entry + 8, little) >= 5
      }
    }
    // Start-of-frame markers hold the pixel size (C4, C8 and CC are not frames).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = view.getUint16(offset + 5)
      const width = view.getUint16(offset + 7)
      return rotated ? { width: height, height: width } : { width, height }
    }
    offset += 2 + length
  }
  return null
}

function pngSize(bytes: Uint8Array): ImageSize | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length < 24 || view.getUint32(0) !== 0x89504e47) return null
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

/**
 * The size an image shows at, read from the first 64 KB of the file, so
 * photos can be laid out at their real shape before they load. Blob URLs
 * never change, so the answer is cached for good.
 */
export async function getImageSize(url: string): Promise<ImageSize> {
  try {
    const response = await fetch(url, { headers: { Range: "bytes=0-65535" }, cache: "force-cache" })
    if (!response.ok) return FALLBACK
    const bytes = new Uint8Array(await response.arrayBuffer())
    return jpegSize(bytes) ?? pngSize(bytes) ?? FALLBACK
  } catch {
    return FALLBACK
  }
}
