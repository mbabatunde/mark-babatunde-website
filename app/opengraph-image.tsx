import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

export const alt = "Mark Babatunde, design engineer"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Static Inter Tight cuts (the face the name is set in): the image renderer
// can't read the variable font next/font serves.
const fonts = Promise.all(
  ["Regular", "SemiBold"].map((weight) =>
    readFile(join(process.cwd(), `assets/fonts/InterTight-${weight}.ttf`))
  )
)

export default async function Image() {
  const [regular, semibold] = await fonts
  return new ImageResponse(
    (
      // The home page's opening, in the site's warm light theme: name, line, address.
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 104px",
          background: "#f6eee1",
          color: "#241c13",
          fontFamily: "Inter Tight",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1 }}>Mark Babatunde</div>
        <div style={{ marginTop: 32, fontSize: 38, color: "#695d4f", maxWidth: 860, lineHeight: 1.35, letterSpacing: "-0.01em" }}>
          Design engineer who builds and writes about design, technology, and AI.
        </div>
        <div style={{ position: "absolute", left: 104, bottom: 64, fontSize: 26, color: "#695d4f" }}>markbabatunde.com</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter Tight", data: regular, weight: 400, style: "normal" },
        { name: "Inter Tight", data: semibold, weight: 600, style: "normal" },
      ],
    }
  )
}
