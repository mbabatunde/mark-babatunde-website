import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

export const alt = "Mark Babatunde, builder and crafter in Atlanta"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Static Instrument Sans cuts (the site's typeface): the image renderer
// can't read the variable font next/font serves.
const fonts = Promise.all(
  ["Regular", "SemiBold"].map((weight) =>
    readFile(join(process.cwd(), `assets/fonts/InstrumentSans-${weight}.ttf`))
  )
)

export default async function Image() {
  const [regular, semibold] = await fonts
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#fcf4e7",
          color: "#151514",
          fontFamily: "Instrument Sans",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 112, fontWeight: 600, letterSpacing: "-0.04em" }}>Mark Babatunde</div>
        <div style={{ marginTop: 28, fontSize: 36, color: "#686864", maxWidth: 820, lineHeight: 1.4 }}>
          Builder and crafter in Atlanta. Writing about the details that make software feel good to use.
        </div>
        <div style={{ position: "absolute", bottom: 56, fontSize: 26, color: "#686864" }}>markbabatunde.com</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Sans", data: regular, weight: 400, style: "normal" },
        { name: "Instrument Sans", data: semibold, weight: 600, style: "normal" },
      ],
    }
  )
}
